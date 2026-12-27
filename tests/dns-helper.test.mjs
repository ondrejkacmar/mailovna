import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, test } from "node:test";
import { handle } from "../dns-broker/broker.js";
import { RESERVED_SLUGS as COPIED } from "../dns-broker/reserved-slugs.js";
import { RESERVED_SLUGS } from "../lib/reserved-slugs.js";

const SECRET = "test-dns-secret-0123456789-0123456789";
const TOKEN = "test-vercel-token";
const ENV = { DNS_BROKER_SECRET: SECRET, DNS_VERCEL_TOKEN: TOKEN, DNS_TEAM_ID: "team_test" };
const DKIM = "abcdefghij0123456789abcdefghij01";

// What lib/shared-sender.js publishes for a newsletter on SES.
function sesRecords(slug, zone = "mailovna.cz") {
	const domain = `${slug}.${zone}`;
	return [
		...["a", "b", "c"].map((end) => ({ type: "CNAME", name: `${DKIM}${end}._domainkey.${domain}`, value: `${DKIM}${end}.dkim.amazonses.com` })),
		{ type: "MX", name: `bounce.${domain}`, value: "10 feedback-smtp.eu-central-1.amazonses.com" },
		{ type: "TXT", name: `bounce.${domain}`, value: "v=spf1 include:amazonses.com ~all" },
		{ type: "CNAME", name: domain, value: "cname.vercel-dns.com" },
	];
}

describe("the DNS helper", () => {
	let zone;
	let hosts;
	let calls;
	let failOnCreate;
	let pageSize;
	let previous;
	const realFetch = globalThis.fetch;
	const quiet = {};

	// Vercel's API, a page at a time.
	async function vercel(input, { method, headers, body }) {
		const url = new URL(input);
		calls.push(`${method} ${url.pathname}`);
		assert.equal(url.origin, "https://api.vercel.com");
		assert.equal(url.searchParams.get("teamId"), "team_test");
		assert.equal(headers.authorization, `Bearer ${TOKEN}`);
		const data = body && JSON.parse(body);
		if (method === "GET" && url.pathname === "/v5/domains/mailovna.cz/records") {
			const start = Number(url.searchParams.get("until") ?? 0);
			const next = start + pageSize < zone.length ? start + pageSize : null;
			return Response.json({ records: zone.slice(start, start + pageSize), pagination: { next } });
		}
		if (method === "POST" && url.pathname === "/v2/domains/mailovna.cz/records") {
			if (failOnCreate-- === 0) return Response.json({ error: { code: "internal" } }, { status: 500 });
			const id = `rec_${zone.length + 1}x${calls.length}`;
			zone.push({ id, createdAt: Date.now(), ...data });
			return Response.json({ uid: id });
		}
		if (method === "DELETE" && url.pathname.startsWith("/v2/domains/mailovna.cz/records/")) {
			zone = zone.filter(({ id }) => id !== url.pathname.split("/").pop());
			return Response.json({});
		}
		if (url.pathname === "/v9/projects/mailovna/domains") return Response.json({ domains: [...hosts.values()], pagination: { next: null } });
		if (method === "POST" && url.pathname === "/v10/projects/mailovna/domains") {
			if (data.name === "taken.example.com") return Response.json({ error: { code: "domain_already_in_use" } }, { status: 409 });
			const host = { name: data.name, verified: true, createdAt: Date.now() };
			hosts.set(data.name, host);
			return Response.json(host);
		}
		const name = url.pathname.split("/").pop();
		if (method === "DELETE") return hosts.delete(name) ? Response.json({}) : Response.json({}, { status: 404 });
		return hosts.has(name) ? Response.json(hosts.get(name)) : Response.json({ error: { code: "not_found" } }, { status: 404 });
	}

	async function ask(payload, { secret = SECRET, timestamp = Math.floor(Date.now() / 1000), body = JSON.stringify(payload), signed = body } = {}) {
		const signature = createHmac("sha256", secret).update(`${timestamp}.${signed}`).digest("hex");
		const headers = { "x-mailcheap-timestamp": String(timestamp), "x-mailcheap-signature": `sha256=${signature}` };
		const response = await handle(new Request("https://dns.example.com/api/records", { method: "POST", headers, body }));
		return { status: response.status, ...(await response.json()) };
	}

	beforeEach(() => {
		zone = [
			{ id: "rec_apex", type: "ALIAS", name: "", value: "vercel", createdAt: 1 },
			{ id: "rec_wild", type: "ALIAS", name: "*", value: "vercel", createdAt: 1 },
			{ id: "rec_dmarc", type: "TXT", name: "_dmarc", value: "v=DMARC1; p=none;", createdAt: 1 },
			{ id: "rec_resend", type: "TXT", name: "resend._domainkey.r", value: "p=x", createdAt: 1 },
		];
		hosts = new Map();
		calls = [];
		failOnCreate = -1;
		pageSize = 2;
		previous = Object.fromEntries(Object.keys(ENV).map((name) => [name, process.env[name]]));
		Object.assign(process.env, ENV);
		globalThis.fetch = vercel;
		for (const level of ["log", "warn", "error"]) {
			quiet[level] = console[level];
			console[level] = () => {};
		}
	});

	afterEach(() => {
		globalThis.fetch = realFetch;
		Object.assign(console, quiet);
		for (const [name, value] of Object.entries(previous)) value === undefined ? delete process.env[name] : (process.env[name] = value);
	});

	test("reserves the app's slugs (copy RESERVED_SLUGS from lib/reserved-slugs.js when this fails)", () => {
		assert.deepEqual([...COPIED], [...RESERVED_SLUGS]);
	});

	test("publishes a shared address's records, tagged, and answers their ids in order", async () => {
		const { status, ids } = await ask({ action: "create", slug: "zapisky", records: sesRecords("zapisky") });
		assert.equal(status, 200);
		const made = ids.map((id) => zone.find((record) => record.id === id));
		assert.deepEqual(made.map(({ type }) => type), ["CNAME", "CNAME", "CNAME", "MX", "TXT", "CNAME"]);
		assert.equal(made[0].name, `${DKIM}a._domainkey.zapisky`);
		assert.deepEqual([made[3].value, made[3].mxPriority], ["feedback-smtp.eu-central-1.amazonses.com", 10]);
		assert.equal(made[5].name, "zapisky");
		assert.ok(made.every(({ comment }) => comment === "mailovna-dns:zapisky"));
	});

	test("uses records left from before again", async () => {
		const first = await ask({ action: "create", slug: "zapisky", records: sesRecords("zapisky") });
		const second = await ask({ action: "create", slug: "zapisky", records: sesRecords("zapisky") });
		assert.deepEqual(second.ids, first.ids);
		assert.equal(zone.length, 10);
	});

	test("takes back what it made when one fails", async () => {
		failOnCreate = 3;
		const { status } = await ask({ action: "create", slug: "zapisky", records: sesRecords("zapisky") });
		assert.equal(status, 502);
		assert.equal(zone.length, 4);
	});

	test("refuses requests the app didn't sign, old ones and changed ones", async () => {
		const payload = { action: "create", slug: "zapisky", records: sesRecords("zapisky") };
		assert.equal((await ask(payload, { secret: "another-secret-0123456789-0123456789" })).status, 401);
		assert.equal((await ask(payload, { timestamp: Math.floor(Date.now() / 1000) - 600 })).status, 401);
		assert.equal((await ask(payload, { signed: "{}" })).status, 401);
		process.env.DNS_BROKER_SECRET = "";
		assert.equal((await ask(payload, { secret: "" })).status, 401);
		assert.deepEqual(calls, []);
	});

	test("writes nothing but a shared address's records under its slug", async () => {
		const web = { type: "CNAME", name: "zapisky.mailovna.cz", value: "cname.vercel-dns.com" };
		const refused = [
			{ ...web, value: "evil.example.com" },
			{ ...web, name: "mailovna.cz" },
			{ ...web, name: "jine.mailovna.cz" },
			{ ...web, name: "xzapisky.mailovna.cz" },
			{ ...web, type: "A", value: "192.0.2.1" },
			{ type: "TXT", name: "_acme-challenge.zapisky.mailovna.cz", value: "x" },
			{ type: "TXT", name: "bounce.zapisky.mailovna.cz", value: "v=spf1 +all" },
			{ type: "MX", name: "zapisky.mailovna.cz", value: "10 feedback-smtp.eu-central-1.amazonses.com" },
			{ type: "MX", name: "bounce.zapisky.mailovna.cz", value: "10 mx.example.com" },
			{ type: "CNAME", name: `${DKIM}._domainkey.zapisky.mailovna.cz`, value: "other.dkim.amazonses.com" },
		];
		for (const record of refused) assert.equal((await ask({ action: "create", slug: "zapisky", records: [web, record] })).status, 403, JSON.stringify(record));
		for (const slug of ["r", "www", "podpora"]) assert.equal((await ask({ action: "create", slug, records: sesRecords(slug) })).status, 403, slug);
		for (const slug of ["", "a.b", "../x", "_dmarc", "*", null]) assert.equal((await ask({ action: "create", slug, records: [web] })).status, 400, String(slug));
		assert.deepEqual(calls, []);
	});

	test("stays off a slug with a record someone else wrote", async () => {
		zone.push({ id: "rec_own", type: "TXT", name: "neco.zapisky", value: "x", createdAt: 1 });
		assert.equal((await ask({ action: "create", slug: "zapisky", records: sesRecords("zapisky") })).status, 409);
		assert.equal(zone.length, 5);
	});

	test("deletes only the slug's own records", async () => {
		const { ids } = await ask({ action: "create", slug: "zapisky", records: sesRecords("zapisky") });
		assert.equal((await ask({ action: "delete", slug: "zapisky", ids: [ids[0], "rec_dmarc"] })).status, 403);
		assert.equal((await ask({ action: "delete", slug: "jine", ids })).status, 403);
		assert.equal((await ask({ action: "delete", slug: "zapisky", ids: ["../../x"] })).status, 400);
		assert.equal(zone.length, 10);
		assert.deepEqual((await ask({ action: "delete", slug: "zapisky", ids: [...ids, "rec_gone"] })).deleted, ids);
		assert.equal(zone.length, 4);
	});

	test("stops at its daily cap", async () => {
		pageSize = 100;
		for (let i = 0; i < 898; i++) zone.push({ id: `rec_n${i}`, type: "TXT", name: `x.n${i}`, value: "x", comment: `mailovna-dns:n${i}`, createdAt: Date.now() });
		assert.equal((await ask({ action: "create", slug: "zapisky", records: sesRecords("zapisky") })).status, 429);
		for (const record of zone) record.createdAt = 1;
		assert.equal((await ask({ action: "create", slug: "zapisky", records: sesRecords("zapisky") })).status, 200);
	});

	test("puts website domains on the app's project and takes them off, never one of its own", async () => {
		assert.deepEqual(await ask({ action: "attach", host: "news.example.com" }), { status: 200, verified: true, verification: [] });
		assert.equal((await ask({ action: "attach", host: "news.example.com" })).status, 200);
		assert.equal((await ask({ action: "attach", host: "taken.example.com" })).status, 409);
		for (const host of ["mailovna.cz", "www.mailovna.cz", "x.vercel.app"]) {
			assert.ok([400, 403].includes((await ask({ action: "attach", host })).status), host);
			assert.ok([400, 403].includes((await ask({ action: "detach", host })).status), host);
		}
		assert.deepEqual(await ask({ action: "detach", host: "news.example.com" }), { status: 200, detached: true });
		assert.deepEqual(await ask({ action: "detach", host: "news.example.com" }), { status: 200, detached: false });
	});

	test("understands the app's own requests", async () => {
		const app = await import("../lib/dns-broker.js");
		Object.assign(process.env, { DNS_BROKER_URL: "https://dns.example.com/api/records" });
		globalThis.fetch = (url, init) => (String(url).startsWith("https://dns.example.com/") ? handle(new Request(url, init)) : vercel(url, init));
		try {
			const { ids } = await app.publishSharedRecords("zapisky", sesRecords("zapisky"));
			assert.equal(ids.length, 6);
			await assert.rejects(app.publishSharedRecords("www", sesRecords("www")), { status: 403, helperProblem: null });
			assert.deepEqual((await app.removeSharedRecords("zapisky", ids)).deleted, ids);
			assert.equal(zone.length, 4);
		} finally {
			delete process.env.DNS_BROKER_URL;
		}
	});

	test("never says the token or the secret", async () => {
		globalThis.fetch = async () => {
			throw new Error(`failed with ${TOKEN}`);
		};
		const answer = await ask({ action: "create", slug: "zapisky", records: sesRecords("zapisky") });
		assert.deepEqual(answer, { status: 502, error: "Vercel didn't answer" });
	});
});
