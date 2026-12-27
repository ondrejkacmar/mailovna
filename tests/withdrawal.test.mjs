import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { form, platformEmails, startTestApp } from "./helpers/app.mjs";
import { runWithRequest } from "./stubs/next-headers.mjs";

const FIELDS = { name: "Jana Nováková", email: "zakaznik@example.org", contract: "Tarif Start, objednáno 5. 1. 2027" };

describe("withdrawing from a contract online", () => {
	let app;
	let withdraw;
	let ip = 0;

	before(async () => {
		app = await startTestApp({ EMAIL_FROM: "Mailovna <hello@example.com>", ADMIN_EMAILS: "admin@example.com" });
		const { withdrawAction } = await import("../app/(site)/odstoupeni-od-smlouvy/actions.js");
		withdraw = (fields, headers = {}) =>
			runWithRequest({ headers: { "x-forwarded-for": `203.0.113.${++ip}`, origin: "http://localhost:3000", host: "localhost:3000", ...headers } }, () => withdrawAction(null, form({ ...FIELDS, ...fields })));
	});

	after(() => app?.stop());

	test("the operator hears of it, and the consumer gets what they declared with the day and time", async () => {
		const result = await withdraw();
		assert.equal(result.ok, true);
		const [operator, confirmation] = platformEmails.slice(-2);
		assert.deepEqual([operator.to].flat(2), ["admin@example.com"]);
		assert.deepEqual([confirmation.to].flat(2), [FIELDS.email]);
		for (const { text, html } of [operator, confirmation]) {
			for (const part of [FIELDS.name, FIELDS.contract, "Odstupuji od smlouvy", result.sentAt]) {
				assert.ok(text.includes(part), part);
				assert.ok(html.includes(part), part);
			}
		}
	});

	test("nothing goes out for a form that's incomplete, has a link, or comes from elsewhere, and what was typed stays", async () => {
		const sent = platformEmails.length;
		for (const fields of [{ name: " " }, { email: "nikam" }, { contract: "" }, { name: "Klikněte na https://spam.example" }, { contract: "spam.example" }, { website: "x" }]) {
			assert.ok((await withdraw(fields)).error, JSON.stringify(fields));
		}
		assert.equal((await withdraw({ contract: "" })).values.name, FIELDS.name);
		assert.ok((await withdraw({}, { origin: "https://elsewhere.example" })).error);
		assert.equal(platformEmails.length, sent);
	});

	test("one address gets no more than three confirmations a day", async () => {
		const email = "casto@example.org";
		for (let time = 0; time < 3; time++) assert.equal((await withdraw({ email })).ok, true);
		assert.match((await withdraw({ email })).error, /e-mailem/);
	});

	test("markup in the fields stays text", async () => {
		await withdraw({ email: "znacky@example.org", name: "<b>Jana</b>" });
		assert.ok(platformEmails.at(-1).html.includes("&lt;b&gt;Jana"));
	});
});
