import Papa from "papaparse";
import { CSV_ACCEPT, STATUS_RANK, mapColumns, normalizeStatus } from "./csv-import.js";
import { decodeCsv } from "./csv-import-cs.js";
import { isEcomail, readEcomail } from "./import-ecomail.js";
import { isEmailkampane, readEmailkampane } from "./import-emailkampane.js";
import { isSmartemailing, readSmartemailing } from "./import-smartemailing.js";

// Reads what the import dialog is given: a CSV, or the ZIP another platform exports. Mailchimp's holds one CSV for each
// kind of contact, named after it, and none of them says it in a column.
export const IMPORT_ACCEPT = [...CSV_ACCEPT, ".zip", "application/zip", "application/x-zip-compressed"];

const MAX_UNZIPPED = 250 * 1024 * 1024;
const MAILCHIMP_NAME = /^(nonsubscribed|transactional|unsubscribed|subscribed|cleaned|archived)/;
// People who never agreed to get emails, like customers of a connected shop.
const NEVER_SUBSCRIBED = ["nonsubscribed", "transactional"];
const STATUSES = { subscribed: "subscribed", unsubscribed: "unsubscribed", cleaned: "cleaned" };

const isZip = (bytes) => bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 3 && bytes[3] === 4;
const baseName = (path) => path.split("/").at(-1);

function parseCsv(name, bytes) {
	const { data, meta } = Papa.parse(decodeCsv(bytes), { header: true, skipEmptyLines: true });
	const headers = meta.fields ?? [];
	if (isEcomail(headers)) return { name, ...readEcomail({ rows: data, headers }), kind: null };
	if (isSmartemailing(headers)) {
		const { hasStatus, ...file } = readSmartemailing({ rows: data, headers });
		return { name, ...file, rows: stricterFirst(file), kind: null, isStatusMissing: !hasStatus };
	}
	if (isEmailkampane(name, headers)) return { name, ...readEmailkampane({ name, rows: data, headers }), kind: null };
	const isMailchimp = headers.includes("LEID") && headers.includes("EUID");
	const kind = isMailchimp ? (MAILCHIMP_NAME.exec(baseName(name).toLowerCase().replace(/[^a-z]/g, ""))?.[1] ?? "unknown") : null;
	return { name, rows: data, headers, kind };
}

// An address on two lists has a row for each, and the first one counts: whoever left one of them stays out.
function stricterFirst({ rows, headers }) {
	const { status } = mapColumns(headers);
	const rank = (row) => STATUS_RANK[normalizeStatus(row[status])];
	return rows.toSorted((a, b) => rank(b) - rank(a));
}

// The kind as a status of its own: a kind the name doesn't tell waits as dormant instead of getting emails.
function withStatus({ rows, headers, kind }) {
	const column = mapColumns(headers).status ?? "Status";
	const status = STATUSES[kind] ?? "dormant";
	return { rows: rows.map((row) => ({ ...row, [column]: status })), headers: [...new Set([...headers, column])] };
}

async function unzipCsvs(bytes) {
	const { unzipSync } = await import("fflate");
	let size = 0;
	const files = unzipSync(bytes, {
		filter: ({ name, originalSize }) => {
			if (!name.toLowerCase().endsWith(".csv") || name.startsWith("__MACOSX/") || baseName(name).startsWith(".")) return false;
			size += originalSize;
			if (size > MAX_UNZIPPED) throw new Error("This ZIP is too big");
			return true;
		},
	});
	return Object.entries(files);
}

// { rows, headers, neverSubscribed, isStatusMissing } or { problem }: "empty", "no-csv" or "several". Throws on a file it can't read.
export async function readImportFile(name, buffer) {
	const bytes = new Uint8Array(buffer);
	if (!isZip(bytes)) {
		const file = parseCsv(name, bytes);
		if (file.rows.length === 0) return { problem: "empty" };
		// Mailchimp's other files say it by their columns. These would come in as active.
		const isHeldBack = file.kind === "archived" || NEVER_SUBSCRIBED.includes(file.kind);
		return { ...(isHeldBack ? withStatus(file) : { rows: file.rows, headers: file.headers }), neverSubscribed: 0, isStatusMissing: Boolean(file.isStatusMissing) };
	}

	const csvs = (await unzipCsvs(bytes)).map(([path, content]) => parseCsv(path, content)).filter(({ headers }) => mapColumns(headers).email);
	if (csvs.length === 0) return { problem: "no-csv" };
	const mailchimp = csvs.filter(({ kind }) => kind);
	if (mailchimp.length === 0) {
		if (csvs.length > 1) return { problem: "several" };
		const [{ rows, headers, isStatusMissing = false }] = csvs;
		return rows.length > 0 ? { rows, headers, neverSubscribed: 0, isStatusMissing } : { problem: "empty" };
	}
	const isNever = ({ kind }) => NEVER_SUBSCRIBED.includes(kind);
	// Stricter first: the first row of an address is the one that counts.
	const order = ["cleaned", "unsubscribed", "archived", "unknown", "subscribed"];
	const files = mailchimp.filter((file) => !isNever(file)).sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind)).map(withStatus);
	const rows = files.flatMap((file) => file.rows);
	const neverSubscribed = mailchimp.filter(isNever).reduce((sum, file) => sum + file.rows.length, 0);
	if (rows.length === 0) return { problem: "empty" };
	return { rows, headers: [...new Set(files.flatMap((file) => file.headers))], neverSubscribed };
}
