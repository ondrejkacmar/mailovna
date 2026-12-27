import { createHmac, timingSafeEqual } from "node:crypto";
import { RESERVED_SLUGS } from "./reserved-slugs.js";

// The DNS helper lib/dns-broker.js talks to: a Vercel project of its own and the only place with a Vercel token, which
// can't be limited to DNS. What keeps it to shared addresses' records and the app's website domains is this file, so the
// zone and the project are fixed here, not read from a request or a variable.
export const ZONE = "mailovna.cz";
export const PROJECT = "mailovna";
const API = "https://api.vercel.com";
const TAG_PREFIX = "mailovna-dns:";
const DAY_MS = 86_400_000;
const MAX_AGE_S = 300;
const MAX_BODY_BYTES = 32_768;
const MAX_RECORDS = 10;
const MAX_NEW_RECORDS_A_DAY = 900;
const MAX_NEW_HOSTS_A_DAY = 100;
const PAGE_SIZE = 100;
const MAX_PAGES = 200;

const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const HOST_PATTERN = /^(?=.{4,253}$)(?:[a-z0-9_](?:[a-z0-9-]{0,61}[a-z0-9])?\.){2,}[a-z]{2,63}$/;
const RECORD_ID_PATTERN = /^[A-Za-z0-9_]{4,64}$/;
const DKIM_NAME_PATTERN = /^([a-z0-9]{16,64})\._domainkey$/;

class Refusal extends Error {
	constructor(status, message) {
		super(message);
		this.status = status;
	}
}

function isSignedByApp(request, body) {
	const secret = process.env.DNS_BROKER_SECRET;
	if (!secret || secret.length < 32) return false;
	const timestamp = request.headers.get("x-mailcheap-timestamp") ?? "";
	if (!/^\d{10}$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > MAX_AGE_S) return false;
	const expected = Buffer.from(`sha256=${createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex")}`);
	const given = Buffer.from(request.headers.get("x-mailcheap-signature") ?? "");
	return given.length === expected.length && timingSafeEqual(given, expected);
}

async function callVercel(method, path, body) {
	const url = new URL(path, API);
	if (process.env.DNS_TEAM_ID) url.searchParams.set("teamId", process.env.DNS_TEAM_ID);
	const response = await fetch(url, {
		method,
		headers: { authorization: `Bearer ${process.env.DNS_VERCEL_TOKEN}`, ...(body && { "content-type": "application/json" }) },
		body: body && JSON.stringify(body),
		signal: AbortSignal.timeout(10_000),
	});
	const data = await response.json().catch(() => null);
	return { ok: response.ok, status: response.status, data, code: data?.error?.code ?? null };
}

function vercelFailed({ status, code }) {
	return new Refusal(502, `Vercel answered ${status}${code ? ` (${code})` : ""}`);
}

async function listAll(path, key) {
	const items = [];
	let until = null;
	for (let page = 0; page < MAX_PAGES; page++) {
		const answer = await callVercel("GET", `${path}?limit=${PAGE_SIZE}${until ? `&until=${until}` : ""}`);
		if (!answer.ok || !Array.isArray(answer.data?.[key])) throw vercelFailed(answer);
		items.push(...answer.data[key]);
		until = answer.data.pagination?.next;
		if (!until) return items;
	}
	// Half a list could hide a record that isn't ours.
	throw new Refusal(502, "The list at Vercel is too long to read");
}

const listRecords = () => listAll(`/v5/domains/${ZONE}/records`, "records");
const countNew = (items) => items.filter(({ createdAt }) => createdAt > Date.now() - DAY_MS).length;
const isInSlug = (name, slug) => name === slug || name.endsWith(`.${slug}`);
const normalizeValue = (value) => String(value).replace(/^"(.*)"$/, "$1").replace(/\.$/, "").toLowerCase();

function readSlug(slug) {
	if (typeof slug !== "string" || !SLUG_PATTERN.test(slug)) throw new Refusal(400, "That isn't a slug");
	if (RESERVED_SLUGS.has(slug)) throw new Refusal(403, `${slug} is reserved`);
	return slug;
}

// One of the few records a shared address has, as Vercel takes it, or a refusal: the website's CNAME, and SES's DKIM
// and MAIL FROM. Anything else, an address or a text of someone's choosing, never gets on the zone.
function readRecord(record, slug) {
	const { type, name, value } = record ?? {};
	if (![type, name, value].every((field) => typeof field === "string" && field.length <= 255)) throw new Refusal(400, "A record needs a type, a name and a value");
	const base = `${slug}.${ZONE}`;
	if (name !== base && !name.endsWith(`.${base}`)) throw new Refusal(403, `${name} isn't under ${base}`);
	const relative = name.slice(0, -ZONE.length - 1);
	const label = name === base ? "" : name.slice(0, -base.length - 1);
	const read = { type, name: relative, value };

	if (type === "CNAME" && label === "" && value === "cname.vercel-dns.com") return read;
	const token = DKIM_NAME_PATTERN.exec(label)?.[1];
	if (type === "CNAME" && token && value === `${token}.dkim.amazonses.com`) return read;
	if (label === "bounce") {
		if (type === "TXT" && value === "v=spf1 include:amazonses.com ~all") return read;
		const mx = type === "MX" && /^10 (feedback-smtp\.[a-z0-9-]{4,30}\.amazonses\.com)$/.exec(value);
		if (mx) return { type, name: relative, value: mx[1], mxPriority: 10 };
	}
	throw new Refusal(403, `${type} ${name} isn't a shared address's record`);
}

async function deleteRecord(id) {
	const answer = await callVercel("DELETE", `/v2/domains/${ZONE}/records/${id}`);
	if (!answer.ok && answer.status !== 404) throw vercelFailed(answer);
}

// All of them or none, and never next to a record this helper didn't write. One left from before, the same and tagged
// for the slug, is used again, so a delete that failed once doesn't keep the slug's address from ever being set up.
async function createRecords({ slug: givenSlug, records: given }) {
	const slug = readSlug(givenSlug);
	if (!Array.isArray(given) || given.length === 0 || given.length > MAX_RECORDS) throw new Refusal(400, `Between 1 and ${MAX_RECORDS} records at a time`);
	const records = given.map((record) => readRecord(record, slug));
	const comment = `${TAG_PREFIX}${slug}`;
	const zone = await listRecords();
	const there = zone.filter(({ name }) => isInSlug(name, slug));
	if (there.some((record) => record.comment !== comment)) throw new Refusal(409, `${slug} has records of its own`);
	const findSame = ({ type, name, value }) =>
		there.find((record) => record.type === type && record.name === name && normalizeValue(record.value) === normalizeValue(value));
	const missing = records.filter((record) => !findSame(record));
	const clash = missing.find(({ type, name }) => there.some((record) => record.name === name && (record.type === "CNAME" || type === "CNAME" || record.type === type)));
	if (clash) throw new Refusal(409, `${clash.type} ${clash.name} is taken`);
	const tagged = zone.filter((record) => record.comment?.startsWith(TAG_PREFIX));
	if (countNew(tagged) + missing.length > MAX_NEW_RECORDS_A_DAY) throw new Refusal(429, "The daily cap of new records is reached");

	const created = [];
	const ids = [];
	try {
		for (const record of records) {
			const same = findSame(record);
			if (same) {
				ids.push(same.id);
				continue;
			}
			const answer = await callVercel("POST", `/v2/domains/${ZONE}/records`, { ...record, ttl: 60, comment });
			if (!answer.ok || !answer.data?.uid) throw answer.status === 409 ? new Refusal(409, `${record.type} ${record.name} is taken`) : vercelFailed(answer);
			created.push(answer.data.uid);
			ids.push(answer.data.uid);
		}
	} catch (error) {
		for (const id of created) await deleteRecord(id).catch(() => console.error(`[dns] left behind ${id} for ${slug}`));
		throw error;
	}
	return { ids };
}

async function deleteRecords({ slug: givenSlug, ids }) {
	const slug = readSlug(givenSlug);
	if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_RECORDS || !ids.every((id) => typeof id === "string" && RECORD_ID_PATTERN.test(id))) {
		throw new Refusal(400, `Between 1 and ${MAX_RECORDS} record ids at a time`);
	}
	const zone = new Map((await listRecords()).map((record) => [record.id, record]));
	const found = ids.map((id) => zone.get(id)).filter(Boolean);
	if (found.some((record) => record.comment !== `${TAG_PREFIX}${slug}` || !isInSlug(record.name, slug))) throw new Refusal(403, `Not all of those are ${slug}'s records`);
	for (const { id } of found) await deleteRecord(id);
	return { deleted: found.map(({ id }) => id) };
}

function readHost(host) {
	if (typeof host !== "string" || !HOST_PATTERN.test(host)) throw new Refusal(400, "That isn't a subdomain");
	const isOurs = [ZONE, "vercel.app", "vercel.com", "now.sh"].some((own) => host === own || host.endsWith(`.${own}`));
	if (isOurs) throw new Refusal(403, `${host} can't be a website domain`);
	return host;
}

function readProjectHost({ verified, verification }) {
	return {
		verified: Boolean(verified),
		verification: (verification ?? []).map(({ type, domain, value }) => ({ type, name: domain, value })),
	};
}

async function attachHost({ host: givenHost }) {
	const host = readHost(givenHost);
	const path = `/v9/projects/${PROJECT}/domains`;
	const there = await callVercel("GET", `${path}/${host}`);
	if (there.ok) {
		if (there.data.verified) return readProjectHost(there.data);
		const checked = await callVercel("POST", `${path}/${host}/verify`);
		return readProjectHost(checked.ok ? { ...there.data, ...checked.data } : there.data);
	}
	if (there.status !== 404) throw vercelFailed(there);
	if (countNew(await listAll(path, "domains")) >= MAX_NEW_HOSTS_A_DAY) throw new Refusal(429, "The daily cap of new website domains is reached");
	const added = await callVercel("POST", `/v10/projects/${PROJECT}/domains`, { name: host });
	if (added.ok) return readProjectHost(added.data);
	if (added.status === 409 || /in_use|already/.test(added.code ?? "")) throw new Refusal(409, `${host} is on another project`);
	throw vercelFailed(added);
}

async function detachHost({ host: givenHost }) {
	const host = readHost(givenHost);
	const answer = await callVercel("DELETE", `/v9/projects/${PROJECT}/domains/${host}`);
	if (!answer.ok && answer.status !== 404) throw vercelFailed(answer);
	return { detached: answer.ok };
}

const ACTIONS = new Map([
	["create", createRecords],
	["delete", deleteRecords],
	["attach", attachHost],
	["detach", detachHost],
]);

// 400, 403, 409 and 413 are about one request; 401, 429 and 5xx say the helper itself has a problem (lib/dns-broker.js).
export async function handle(request) {
	const reply = (status, data) => Response.json(data, { status, headers: { "cache-control": "no-store" } });
	const body = await request.text();
	if (Buffer.byteLength(body) > MAX_BODY_BYTES) return reply(413, { error: "Too large" });
	if (!isSignedByApp(request, body)) return reply(401, { error: "Not signed by the app" });
	if (!process.env.DNS_VERCEL_TOKEN) return reply(503, { error: "The helper has no Vercel token" });
	let payload;
	try {
		payload = JSON.parse(body);
	} catch {
		return reply(400, { error: "Not JSON" });
	}
	const run = ACTIONS.get(payload?.action);
	if (!run) return reply(400, { error: "Unknown action" });
	const about = JSON.stringify([payload.action, payload.slug ?? payload.host]).slice(0, 300);
	try {
		const result = await run(payload);
		console.log(`[dns] ${about} ${JSON.stringify(result.ids ?? result.deleted ?? [])}`);
		return reply(200, result);
	} catch (error) {
		const status = error instanceof Refusal ? error.status : 502;
		const message = error instanceof Refusal ? error.message : "Vercel didn't answer";
		console.warn(`[dns] refused ${status} ${about}: ${message}`);
		return reply(status, { error: message });
	}
}
