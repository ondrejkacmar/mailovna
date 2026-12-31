// Emailkampane.cz's exports, for lib/import-file.js. Adresář všech kontaktů has everyone, with Aktivní: 1 active,
// 0 unsubscribed, 2 unsubscribed from some of their groups. The other two files never say what they hold in the rows:
// Nedoručitelné kontakty has a column of its own, and Odhlášené kontakty has only E-mail once it isn't empty, so its
// name is all that tells.

const STATUSES = { 1: "přihlášený", 0: "odhlášený", 2: "odhlášený" };
const BOUNCE_REASON = "Důvod deaktivace";
const COLUMN_NAMES = new Map([
	["Jméno", "Křestní jméno"],
	["Jméno 5. pád", "Oslovení"],
]);
const OWN_COLUMNS = new Set(["Rating", "Aktivní", "Příjmení 5. pád", "Pohlaví", BOUNCE_REASON]);

const hasRating = (headers) => headers.includes("E-mail") && headers.includes("Rating");
const isDirectory = (headers) => hasRating(headers) && headers.includes("Aktivní");
const isBounced = (headers) => hasRating(headers) && headers.includes(BOUNCE_REASON);
const isUnsubscribed = (name) => /emailkampane-odhlasene-kontakty/i.test(name);

// name: the file's, without which the unsubscribed ones look like any list of addresses.
export function isEmailkampane(name, headers) {
	return isDirectory(headers) || isBounced(headers) || (isUnsubscribed(name) && headers.includes("E-mail"));
}

export function isEmailkampaneOwnColumn(column, headers) {
	return OWN_COLUMNS.has(column) && (isDirectory(headers) || isBounced(headers));
}

export function readEmailkampane({ name, rows, headers }) {
	const nameOf = (column) => {
		const renamed = COLUMN_NAMES.get(column);
		return renamed && !headers.includes(renamed) ? renamed : column;
	};
	const readStatus = (row) => {
		if (isBounced(headers)) return "nedoručitelný";
		if (isUnsubscribed(name)) return "odhlášený";
		// Anything else waits as dormant instead of getting emails.
		const active = String(row["Aktivní"] ?? "").trim();
		return Object.hasOwn(STATUSES, active) ? STATUSES[active] : "nepotvrzený";
	};
	return {
		headers: [...new Set([...headers.map(nameOf), "Stav"])],
		rows: rows.map((row) => ({
			...Object.fromEntries(Object.entries(row).map(([column, value]) => [nameOf(column), value])),
			Stav: readStatus(row),
		})),
	};
}
