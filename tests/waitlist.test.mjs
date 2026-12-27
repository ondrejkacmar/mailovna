import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { createSubscribeToken } from "../lib/signup-form-token.js";
import { anonymous, as, catchRedirect, form, platformEmails, signIn, startTestApp, withEnv } from "./helpers/app.mjs";
import { runWithRequest } from "./stubs/next-headers.mjs";
import { flushAfter } from "./stubs/next-server.mjs";

const FORM = "mailovna-waitlist";
const OPEN = { MAILOVNA_OPERATOR: "Example s.r.o.", MAILOVNA_CONTACT_EMAIL: "hello@example.com" };

describe("the waitlist", () => {
	let app;
	let m;
	let ip = 0;

	const join = (fields, { secondsAgo = 5, headers = {} } = {}) =>
		withEnv(OPEN, () =>
			runWithRequest({ headers: { "x-forwarded-for": `198.51.100.${++ip}`, origin: "http://localhost:3000", host: "localhost:3000", ...headers } }, () =>
				m.actions.joinWaitlistAction(null, form({ token: createSubscribeToken(FORM, Date.now() - secondsAgo * 1000), ...fields }))
			)
		);
	const emailsTo = (email) => platformEmails.filter(({ to }) => to.includes(email));

	before(async () => {
		process.env.MAILOVNA_PRELAUNCH = "true";
		app = await startTestApp({ MAILCHEAP_CLOUD: "", EMAIL_FROM: "Mailovna <hello@example.com>" });
		m = {
			actions: await import("../app/(site)/waitlist/actions.js"),
			waitlist: await import("../lib/marketing/waitlist.js"),
			WaitlistSignup: (await import("../models/WaitlistSignup.js")).default,
			proxy: (await import("../proxy.js")).proxy,
			NextRequest: (await import("next/server")).NextRequest,
		};
	});

	after(() => {
		delete process.env.MAILOVNA_PRELAUNCH;
		return app?.stop();
	});

	test("an address is on the list at once, with its consent, and gets one email, whose link deletes it", async () => {
		const email = "ctenar@example.org";
		assert.deepEqual(await join({ email }), { ok: true });
		assert.deepEqual(await join({ email }), { ok: true }, "the same answer for an address on the list");
		await flushAfter();
		assert.equal(emailsTo(email).length, 1);

		const saved = await m.WaitlistSignup.findOne({ email }).lean();
		assert.equal(saved.consent, m.waitlist.CONSENT);

		const token = m.waitlist.createWaitlistToken(saved._id);
		assert.ok(emailsTo(email)[0].text.includes(`/waitlist?token=${token}`));
		await catchRedirect(anonymous(() => m.actions.leaveWaitlistAction(form({ token }))));
		assert.equal(await m.WaitlistSignup.countDocuments({ email }), 0);
	});

	test("nobody gets more than three emails, ten minutes apart", async () => {
		const email = "opakovane@example.org";
		const at = (minutes) => m.waitlist.joinWaitlist(email, new Date(Date.now() + minutes * 60_000));
		assert.ok(await at(0));
		assert.equal(await at(5), null);
		assert.ok(await at(11));
		assert.ok(await at(22));
		assert.equal(await at(33), null);
	});

	test("a script's post saves nothing", async () => {
		const saved = await m.WaitlistSignup.countDocuments();
		assert.ok((await join({ email: "origin@example.org" }, { headers: { origin: "https://elsewhere.example" } })).error);
		assert.ok((await join({ email: "token@example.org", token: "x" })).error);
		assert.ok((await join({ email: "other@example.org", token: createSubscribeToken("other", Date.now() - 5000) })).error);
		assert.ok((await join({ email: "fast@example.org" }, { secondsAgo: 0 })).error);
		assert.ok((await join({ email: "old@example.org" }, { secondsAgo: 25 * 3600 })).error);
		assert.ok((await join({ email: { $ne: null } })).error);
		assert.deepEqual(await join({ email: "trap@example.org", website: "https://spam.example" }), { ok: true });
		const token = createSubscribeToken(FORM, Date.now() - 5000);
		assert.equal((await join({ email: "once@example.org", token })).ok, true);
		assert.ok((await join({ email: "twice@example.org", token })).error, "a token signs up one address");
		assert.equal(await m.WaitlistSignup.countDocuments(), saved + 1);
	});

	test("without someone answerable for the addresses, the list is closed", async () => {
		const result = await anonymous(() => m.actions.joinWaitlistAction(null, form({ email: "closed@example.org" })));
		assert.ok(result.error);
		assert.equal(await m.WaitlistSignup.countDocuments({ email: "closed@example.org" }), 0);
	});

	test("a forged link does nothing", async () => {
		const [signup] = await m.WaitlistSignup.find().limit(1).lean();
		const token = m.waitlist.createWaitlistToken(signup._id);
		for (const forged of [null, "", String(signup._id), `${signup._id}.`, `${token.slice(0, -4)}AAAA`, `${"a".repeat(24)}.${token.split(".")[1]}`]) {
			assert.equal(m.waitlist.readWaitlistToken(forged), null);
			assert.equal(await m.waitlist.leaveWaitlist(forged), false);
		}
		assert.ok(await m.WaitlistSignup.exists({ _id: signup._id }));
	});

	test("only an admin gets the file, with no address a formula", async () => {
		for (const email of ["zajemce@example.org", "=1+1@example.org"]) await m.waitlist.joinWaitlist(email);

		const { GET } = await import("../app/admin/waitlist/route.js");
		const csv = await (await as(await signIn("admin@example.com"), () => GET())).text();
		assert.match(csv, /^email,subscribed_at\n/);
		assert.match(csv, /^"zajemce@example\.org",\d{4}-/m);
		assert.match(csv, /^"'=1\+1@example\.org",/m);
		await assert.rejects(anonymous(() => GET()), "a visitor gets nothing");
		await withEnv({ ALLOWED_EMAILS: "other@example.com" }, async () => {
			const other = await signIn("other@example.com");
			await assert.rejects(as(other, () => GET()), "nor does someone who isn't an admin");
		});
	});

	test("before launch, visitors get the landing page at / and the rest of the dashboard still asks them to sign in", async () => {
		const open = (path) => m.proxy(new m.NextRequest(`http://localhost:3000${path}`, { headers: { host: "localhost:3000" } }));
		assert.equal(new URL((await open("/")).headers.get("x-middleware-rewrite")).pathname, "/uvod");
		for (const path of ["/ochrana-osobnich-udaju", "/waitlist"]) assert.equal((await open(path)).headers.get("location"), null, path);
		assert.match((await open("/contacts")).headers.get("location"), /\/signin/);
	});
});
