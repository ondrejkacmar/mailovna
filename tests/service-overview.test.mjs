import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import mongoose from "mongoose";
import { activate, as, form, anonymous, signIn, startTestApp, withEnv } from "./helpers/app.mjs";

const NOW = new Date();
const DAY_MS = 86_400_000;

describe("the operator's overview", () => {
	let app;
	let m;
	let admin;
	let customer;

	const offered = async (extra) => {
		const tools = new Map();
		await m.site.siteExtensions.addMcpTools({ registerTool: (name, _config, run) => tools.set(name, run) }, extra);
		return tools;
	};
	const connected = (user, email = user.email) => ({ user: { id: String(user.id), email }, connection: { id: "1", clientId: "https://claude.ai/x" } });

	before(async () => {
		app = await startTestApp();
		m = {
			site: await import("../lib/marketing/site-extensions.js"),
			overview: await import("../lib/marketing/overview.js"),
			mcpRoute: await import("../app/mcp/route.js"),
			apiKeys: await import("../app/(app)/api-keys/actions.js"),
			Message: (await import("../models/Message.js")).default,
			Account: (await import("../models/Account.js")).default,
		};
		admin = await signIn("admin@example.com");
		customer = await signIn("overview-customer@example.com");
		await activate(admin);
		await activate(customer);
		for (const user of [admin, customer]) {
			user.id = (await mongoose.connection.db.collection("users").findOne({ email: user.email }))._id;
		}
	});

	after(() => app?.stop());

	test("only an admin who connected with OAuth gets it", async () => {
		assert.deepEqual([...(await offered(connected(admin))).keys()], ["get_service_overview"]);
		assert.equal((await offered(connected(customer))).size, 0);
		assert.equal((await offered({ ...connected(admin), connection: undefined })).size, 0, "an API key");
		assert.equal((await offered(connected(customer, admin.email))).size, 0, "the stored user decides, not the address given");
	});

	test("an address nobody verified isn't an admin's", async () => {
		const users = mongoose.connection.db.collection("users");
		await users.updateOne({ _id: admin.id }, { $set: { emailVerified: false } });
		try {
			assert.equal((await offered(connected(admin))).size, 0);
		} finally {
			await users.updateOne({ _id: admin.id }, { $set: { emailVerified: true } });
		}
	});

	test("an admin's API key doesn't list or run it", async () => {
		const created = await as(admin, () => m.apiKeys.createApiKey(null, form({ name: "Agent", level: "full" })));
		assert.ok(created.key, JSON.stringify(created));
		const { key } = created;
		const call = async (method, params = {}) => {
			const request = new Request("http://localhost:3000/mcp", {
				method: "POST",
				headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-06-18", authorization: `Bearer ${key}` },
				body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
			});
			return (await anonymous(() => m.mcpRoute.POST(request))).text();
		};
		const list = await call("tools/list");
		assert.match(list, /list_newsletters/);
		assert.doesNotMatch(list, /get_service_overview/);
		assert.doesNotMatch(await call("tools/call", { name: "get_service_overview", arguments: {} }), /updatedAt/);
	});

	test("counts by Prague's days, without test emails, and says nothing about anyone", async () => {
		const account = await m.Account.findOne({ ownerId: customer.id }).lean();
		const message = (kind, sentAt) => ({ accountId: account._id, kind, sentAt, createdAt: sentAt, _id: new mongoose.Types.ObjectId(), campaignId: new mongoose.Types.ObjectId(), contactId: new mongoose.Types.ObjectId() });
		await m.Message.collection.insertMany([message("campaign", NOW), message("welcome", NOW), message("test", NOW), message("campaign", new Date(NOW - 90 * DAY_MS))]);
		await withEnv({ STRIPE_SECRET_KEY: "" }, async () => {
			const overview = await m.overview.getOverview(NOW);
			assert.equal(overview.days.length, 60);
			assert.equal(new Set(overview.days.map(({ day }) => day)).size, 60);
			const today = overview.days.at(-1);
			assert.equal(today.day, m.overview.toDay(NOW));
			assert.equal(today.sent, 2);
			assert.equal(overview.days.reduce((sum, { sent }) => sum + sent, 0), 2);
			assert.equal(today.signups, 2);
			assert.ok(today.logins >= 2);
			assert.equal(overview.users, 2);
			assert.equal(overview.paying, 2);
			assert.ok(overview.mrr > 0);
			assert.equal(overview.income, null, "unknown isn't zero");
			assert.doesNotMatch(JSON.stringify(overview), /@|customer/);
		});
		assert.equal(m.overview.toDay(new Date("2026-12-27T23:30:00Z")), "2026-12-28");
	});

	test("income is this month's paid charges in crowns, less refunds", async () => {
		const at = (date) => Math.floor(Date.parse(date) / 1000);
		const charge = (fields) => ({ object: "charge", paid: true, currency: "czk", amount_captured: 23_900, amount_refunded: 0, created: at("2026-12-10T10:00:00Z"), ...fields });
		const data = [
			charge({ id: "ch_1" }),
			charge({ id: "ch_2", amount_refunded: 10_000 }),
			charge({ id: "ch_3", paid: false }),
			charge({ id: "ch_4", currency: "usd" }),
			charge({ id: "ch_5", created: at("2026-11-30T22:00:00Z") }),
			charge({ id: "ch_6", created: at("2026-11-30T23:30:00Z") }),
		];
		const original = globalThis.fetch;
		globalThis.fetch = async () => Response.json({ object: "list", url: "/v1/charges", has_more: false, data });
		try {
			await withEnv({ STRIPE_SECRET_KEY: "sk_example" }, async () => {
				const { income } = await m.overview.getOverview(new Date("2026-12-28T12:00:00Z"));
				assert.deepEqual(income, { month: "2026-12", amount: 239 + 139 + 239 });
			});
		} finally {
			globalThis.fetch = original;
		}
	});
});
