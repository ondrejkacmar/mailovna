import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import mongoose from "mongoose";
import { activate, addAuthor, as, catchRedirect, form, jsonRequest, signIn, startTestApp } from "./helpers/app.mjs";
import { published } from "./stubs/qstash.mjs";
import { sent as sesEmails } from "./stubs/ses.mjs";

// A new account's free emails (lib/free-emails.js), through the real dashboard actions, jobs and API.
let app;
let m;
let processed = 0;

async function runJobs() {
	while (processed < published.length) {
		const { url, body } = published[processed++];
		if (url.endsWith("/api/jobs/send-batch")) await m.sendBatchRoute.POST(jsonRequest(url, { method: "POST", body }));
	}
}

async function customer(email, { contacts = 0 } = {}) {
	const user = await signIn(email);
	const slug = email.split("@")[0].replace(/[^a-z0-9]/g, "-");
	const url = await as(user, () =>
		catchRedirect(
			m.newsletters.saveNewsletter(
				null,
				form({ name: `${slug} news`, slug, fromEmail: `hello@${slug}.mailcheapmail.com`, postalAddress: "1 Main St, Paris", archiveEnabled: "on" })
			)
		)
	);
	user.newsletterId = url.split("/").at(-1);
	user.slug = slug;
	await addAuthor(user);
	if (contacts) assert.ok(!(await importRows(user, contacts)).error);
	return user;
}

function rows(user, count, from = 0) {
	return Array.from({ length: count }, (_, index) => ({ email: `reader${from + index}@${user.slug}.example.org`, status: "active" }));
}

function importRows(user, count, from = 0) {
	return as(user, () => m.contacts.importContacts({ newsletterId: user.newsletterId, consent: true, rows: rows(user, count, from) }));
}

async function draft(user, subject = "Issue") {
	const id = (await as(user, () => catchRedirect(m.campaigns.createCampaign(user.newsletterId)))).split("/").at(-1);
	await as(user, () => m.campaigns.saveCampaign(id, { subject, previewText: "This week", body: "<p>Hello</p>" }));
	return id;
}

async function send(user, subject) {
	const id = await draft(user, subject);
	const before = sesEmails.length;
	const result = await as(user, () => m.campaigns.sendCampaign(id));
	await runJobs();
	return { id, result, emails: sesEmails.slice(before), campaign: await m.Campaign.findOne({ accountId: user.accountId, _id: id }).lean() };
}

const emailsSent = async (user) => (await m.Account.findById(user.accountId).lean()).usage?.emailsSent ?? 0;

before(async () => {
	app = await startTestApp({ QSTASH_CURRENT_SIGNING_KEY: "sig-current", QSTASH_NEXT_SIGNING_KEY: "sig-next" });
	m = {
		newsletters: await import("../app/(app)/newsletters/actions.js"),
		campaigns: await import("../app/(app)/campaigns/actions.js"),
		contacts: await import("../app/(app)/contacts/actions.js"),
		sendBatchRoute: await import("../app/api/jobs/send-batch/route.js"),
		scheduledRoute: await import("../app/api/jobs/send-scheduled/route.js"),
		runAction: (await import("../lib/actions/run-action.js")).runAction,
		state: await import("../lib/account-state.js"),
		free: await import("../lib/free-emails.js"),
		Account: (await import("../models/Account.js")).default,
		Campaign: (await import("../models/Campaign.js")).default,
		Contact: (await import("../models/Contact.js")).default,
		FreeEmailClaim: (await import("../models/FreeEmailClaim.js")).default,
	};
});

after(() => app?.stop());

describe("free emails", () => {
	test("a new account sends 100 emails without a plan, once, and then needs one", async () => {
		const user = await customer("first-hundred@example.com", { contacts: 60 });
		const first = await send(user, "First");
		assert.ok(!first.result?.error, JSON.stringify(first.result));
		assert.equal(first.campaign.status, "sent", first.campaign.pauseReason);
		assert.equal(first.emails.length, 60);
		assert.equal(await emailsSent(user), 60);

		const second = await send(user, "Second");
		assert.match(second.result.error, /needs 60 emails and you have 40 free emails left/);
		assert.equal(second.result.code, "plan_limit_emails");
		assert.equal(second.emails.length, 0);
		assert.equal(second.campaign.status, "draft");

		await m.Contact.deleteMany({ accountId: user.accountId, email: { $in: rows(user, 20).map(({ email }) => email) } });
		const third = await send(user, "Third");
		assert.equal(third.emails.length, 40);
		assert.equal(await emailsSent(user), 100);
		assert.equal(m.state.getFreeEmailsLeft(await m.Account.findById(user.accountId).lean()), 0);
		assert.match((await send(user, "Fourth")).result.error, /free emails are used up/);
	});

	test("its emails have no Read online link, as its website is offline, and the unsubscribe link stays", async () => {
		const user = await customer("no-online-link@example.com", { contacts: 1 });
		const { emails } = await send(user, "Hello readers");
		assert.equal(emails.length, 1);
		const raw = JSON.stringify(emails[0]);
		assert.doesNotMatch(raw, /Read online/);
		assert.match(raw, /unsubscribe/i);
	});

	test("two sends at once never go over the allowance", async () => {
		const user = await customer("two-at-once@example.com", { contacts: 70 });
		const ids = [await draft(user, "One"), await draft(user, "Two")];
		const before = sesEmails.length;
		await Promise.all(ids.map((id) => as(user, () => m.campaigns.sendCampaign(id))));
		await runJobs();
		assert.ok(sesEmails.length - before <= 100, `${sesEmails.length - before} emails`);
		assert.ok((await emailsSent(user)) <= 100);
	});

	test("a scheduled campaign goes out on them", async () => {
		const user = await customer("scheduled-free@example.com", { contacts: 3 });
		const id = await draft(user, "Later");
		const result = await as(user, () => m.campaigns.scheduleCampaign(id, { scheduledAt: new Date(Date.now() + 3_600_000).toISOString() }));
		assert.ok(!result?.error, JSON.stringify(result));
		const filter = { accountId: user.accountId, _id: id };
		assert.equal((await m.Campaign.findOne(filter).lean()).status, "scheduled");
		const scheduledAt = new Date(Date.now() - 1000);
		await m.Campaign.updateOne(filter, { $set: { scheduledAt } });
		const body = { accountId: String(user.accountId), campaignId: id, scheduledAt: scheduledAt.toISOString() };
		await m.scheduledRoute.POST(jsonRequest("http://localhost:3000/api/jobs/send-scheduled", { method: "POST", body }));
		await runJobs();
		assert.equal((await m.Campaign.findOne(filter).lean()).status, "sent");
		assert.equal(await emailsSent(user), 3);
	});

	test("the list holds 100 contacts, imported or added by hand; the same rows again take no more room", async () => {
		const user = await customer("full-list@example.com", { contacts: 99 });
		assert.match((await importRows(user, 2, 99)).error, /your list holds 100 contacts/);
		assert.ok(!(await importRows(user, 99)).error);
		const add = (email) => as(user, () => m.contacts.addContact(null, form({ newsletterId: user.newsletterId, email, consent: "on" })));
		assert.ok(!(await add("hundredth@example.org")).error);
		const over = await add("one-too-many@example.org");
		assert.equal(over.code, "subscription_required");
		assert.equal(await m.Contact.countDocuments({ accountId: user.accountId }), 100);
		assert.match((await importRows(user, 101, 500)).error, /your list holds 100 contacts/);
	});

	test("the API and MCP still need a plan, and so does publishing on the website", async () => {
		const user = await customer("api-needs-plan@example.com", { contacts: 1 });
		const id = await draft(user);
		const account = await m.Account.findById(user.accountId).lean();
		for (const via of ["api", "mcp"]) {
			await assert.rejects(m.runAction("send_campaign", { account, input: { id }, via }), { code: "subscription_required" });
			await assert.rejects(m.runAction("import_contacts", { account, input: { consent: true, contacts: [{ email: "a@example.org" }] }, via }), { code: "subscription_required" });
		}
		await m.Campaign.updateOne({ accountId: user.accountId, _id: id }, { $set: { publishTo: "web" } });
		assert.equal((await as(user, () => m.campaigns.sendCampaign(id))).code, "subscription_required");
	});

	test("an inbox gets them once: another alias of it that signs up after its account is gone has none", async () => {
		const first = await customer("jane.doe@gmail.com", { contacts: 1 });
		assert.equal((await send(first)).emails.length, 1);
		await mongoose.connection.db.collection("users").deleteOne({ _id: first.userId });
		await m.Account.deleteOne({ _id: first.accountId });
		const alias = await customer("janedoe+news@gmail.com", { contacts: 1 });
		const refused = await send(alias);
		assert.match(refused.result.error, /already used its free emails/);
		assert.equal(refused.emails.length, 0);
		const claims = await m.FreeEmailClaim.find({ accountId: first.accountId }).lean();
		assert.equal(claims.length, 1);
		assert.doesNotMatch(JSON.stringify(claims), /jane/);
	});

	test("a plan starts with all its emails, and the free ones don't come back when it ends", async () => {
		const user = await customer("plan-after-free@example.com", { contacts: 5 });
		assert.equal((await send(user)).emails.length, 5);
		await activate(user);
		assert.equal(await emailsSent(user), 0);
		assert.equal((await send(user)).emails.length, 5);
		await m.Account.updateOne({ _id: user.accountId }, { $set: { subscriptionStatus: "canceled" } });
		const account = await m.Account.findById(user.accountId).lean();
		assert.equal(m.state.getFreeEmailsLeft(account), null);
		const ended = await send(user);
		assert.equal(ended.result.code, "subscription_required");
		assert.equal(ended.emails.length, 0);
	});

	test("a blocked account can't use them", async () => {
		const user = await customer("blocked-free@example.com", { contacts: 1 });
		const id = await draft(user);
		await m.Account.updateOne({ _id: user.accountId }, { $set: { status: "paused", pauseReason: "Spam" } });
		assert.equal((await as(user, () => m.campaigns.sendCampaign(id))).code, "account_blocked");
		assert.equal(await emailsSent(user), 0);
	});

	test("there are none without a shared address, or on a self-hosted server", () => {
		const { SHARED_DOMAIN, MAILCHEAP_CLOUD } = process.env;
		assert.equal(m.free.canUseFreeEmails({ usage: { emailsSent: 0 } }), true);
		try {
			process.env.SHARED_DOMAIN = "";
			assert.equal(m.free.canUseFreeEmails({ usage: { emailsSent: 0 } }), false);
			process.env.SHARED_DOMAIN = SHARED_DOMAIN;
			process.env.MAILCHEAP_CLOUD = "";
			assert.equal(m.free.canUseFreeEmails({ usage: { emailsSent: 0 } }), false);
		} finally {
			Object.assign(process.env, { SHARED_DOMAIN, MAILCHEAP_CLOUD });
		}
	});
});
