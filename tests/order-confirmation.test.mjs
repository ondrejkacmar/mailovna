import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";
import Stripe from "stripe";
import { mockService, mockStripe, platformEmails, signIn, startTestApp } from "./helpers/app.mjs";

const NOW = Math.floor(Date.UTC(2027, 0, 10, 12) / 1000);
const PAGE = `<html><head><style>p{}</style></head><body><main class="mx-auto"><h1 class="x">Podmínky</h1><!-- --><script>alert(1)</script><p style="color:red" onclick="x()">Viz <a class="y" href="/dpa">smlouva</a> a <a href="#form">vzor</a>.</p></main><footer>patička</footer></body></html>`;

describe("the order confirmation", () => {
	let app;
	let m;
	let session;
	let updates;
	let pageStatus;

	const subscription = (accountId) => ({
		id: "sub_1",
		object: "subscription",
		customer: `cus_${accountId}`,
		status: "active",
		metadata: { accountId },
		cancel_at: null,
		cancel_at_period_end: false,
		items: {
			object: "list",
			data: [
				{
					id: "si_1",
					price: { id: "price_1", lookup_key: "mailcheap_starter_monthly", unit_amount: 1900, currency: "usd", recurring: { interval: "month" } },
					current_period_start: NOW,
					current_period_end: NOW + 31 * 86_400,
				},
			],
		},
	});

	async function complete() {
		const payload = JSON.stringify({ id: "evt_1", object: "event", type: "checkout.session.completed", created: NOW, data: { object: session } });
		const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET });
		const response = await m.webhook.POST(new Request("http://localhost:3000/api/webhooks/stripe", { method: "POST", headers: { "stripe-signature": signature }, body: payload }));
		return { status: response.status, body: await response.json() };
	}
	const confirmations = () => platformEmails.filter(({ subject }) => subject === "Potvrzení objednávky Mailovny");

	before(async () => {
		app = await startTestApp({ MAILOVNA_OPERATOR: "Example s.r.o., Praha", MAILOVNA_CONTACT_EMAIL: "hello@example.com" });
		m = { webhook: await import("../app/api/webhooks/stripe/route.js"), order: await import("../lib/marketing/order-confirmation.js") };
		mockService("http://localhost:3000/", () => new Response(PAGE, { status: pageStatus }));
	});

	beforeEach(async () => {
		platformEmails.length = 0;
		updates = [];
		pageStatus = 200;
		const user = await signIn(`buyer${Math.random().toString(36).slice(2)}@example.com`);
		platformEmails.length = 0;
		session = {
			id: "cs_1",
			object: "checkout.session",
			mode: "subscription",
			subscription: "sub_1",
			customer: `cus_${user.accountId}`,
			client_reference_id: String(user.accountId),
			customer_details: { email: "buyer@example.com" },
			amount_total: 1900,
			created: NOW,
			metadata: { accountId: String(user.accountId) },
		};
		mockStripe(({ method, path, body }) => {
			if (path === "/v1/subscriptions/sub_1") return subscription(String(user.accountId));
			if (method === "POST" && path === "/v1/checkout/sessions/cs_1") {
				updates.push([...body]);
				for (const [key, value] of body) session.metadata[key.slice("metadata[".length, -1)] = value;
				return session;
			}
			if (path === "/v1/checkout/sessions/cs_1") return session;
			return { status: 404, error: { type: "invalid_request_error", message: `No mock for ${method} ${path}` } };
		});
	});

	after(() => app?.stop());

	test("an order is confirmed once, with what was bought and the terms themselves", async () => {
		const { status, body } = await complete();
		assert.equal(status, 200);
		assert.equal(body.orderConfirmed, true);
		assert.equal((await complete()).status, 200);
		assert.equal(updates.length, 1);

		const [email, ...others] = confirmations();
		assert.equal(others.length, 0, "Stripe's second delivery sends nothing");
		assert.deepEqual(email.to, ["buyer@example.com"]);
		assert.match(email.text, /měsíční platba/);
		assert.match(email.text, /Zaplaceno: 19\sKč/);
		assert.match(email.text, /10\. ledna 2027/);
		assert.match(email.text, /10\. února 2027/);
		assert.match(email.text, /hello@example\.com/);
		assert.match(email.html, /<h1>Podmínky<\/h1>/);
		assert.match(email.html, /Example s\.r\.o\./);
	});

	test("without the terms' page, the email links to them", async () => {
		pageStatus = 500;
		assert.equal((await complete()).body.orderConfirmed, true);
		assert.match(confirmations()[0].html, /<a href="http:\/\/localhost:3000\/obchodni-podminky">/);
	});

	test("the terms come without scripts, styles or attributes", () => {
		assert.equal(m.order.toPlainHtml(PAGE, "https://example.com"), '<h1>Podmínky</h1><p>Viz <a href="https://example.com/dpa">smlouva</a> a <a>vzor</a>.</p>');
		assert.equal(m.order.toPlainHtml("<p>x</p>", "https://example.com"), null);
	});
});
