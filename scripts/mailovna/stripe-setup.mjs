// Sets Stripe up for Mailovna: the four products with their monthly and yearly prices, the customer portal and the
// webhook. Whatever is there already stays, so it can run again. Never prints a key.
// node --env-file=.env.local scripts/mailovna/stripe-setup.mjs          test mode, with STRIPE_SECRET_KEY
// node --env-file=.env.local scripts/mailovna/stripe-setup.mjs --live   live mode, with STRIPE_LIVE_SECRET_KEY: also adds
//                                                                      the webhook and puts both keys in Vercel
// --dry only says what it would do.
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import Stripe from "stripe";
import { PRICES, YEARLY_MONTHS_PAID } from "../../lib/marketing/prices.js";

const SITE = "https://mailovna.cz";
const API_VERSION = "2026-09-30.endive";
const EVENTS = [
	"checkout.session.completed",
	"customer.subscription.created",
	"customer.subscription.updated",
	"customer.subscription.deleted",
	"invoice.paid",
	"radar.early_fraud_warning.created",
];

// prefix: the lookup keys', which the app expects to be mailcheap.
export async function setUpPrices({ stripe, isDry = false, prefix = "mailcheap", log = console.log }) {
	const products = [];
	for (const { id, name, price } of PRICES) {
		const wanted = [
			{ lookup_key: `${prefix}_${id}_monthly`, unit_amount: price * 100, interval: "month" },
			{ lookup_key: `${prefix}_${id}_yearly`, unit_amount: price * YEARLY_MONTHS_PAID * 100, interval: "year" },
		];
		const { data } = await stripe.prices.list({ lookup_keys: wanted.map(({ lookup_key }) => lookup_key), active: true });
		let product = data[0]?.product;
		const ids = [];
		for (const { lookup_key, unit_amount, interval } of wanted) {
			const found = data.find((candidate) => candidate.lookup_key === lookup_key);
			if (found) {
				const isRight = found.unit_amount === unit_amount && found.currency === "czk" && found.recurring?.interval === interval;
				if (!isRight) throw new Error(`${lookup_key} má ve Stripe jinou částku než ceník. Opravte ji ručně.`);
				ids.push(found.id);
				log(`už je   ${lookup_key} ${unit_amount / 100} Kč`);
				continue;
			}
			log(`${isDry ? "přidá  " : "hotovo "} ${lookup_key} ${unit_amount / 100} Kč`);
			if (isDry) continue;
			product ??= (await stripe.products.create({ name: `Mailovna ${name}` })).id;
			ids.push((await stripe.prices.create({ product, currency: "czk", unit_amount, recurring: { interval }, lookup_key })).id);
		}
		if (product) products.push({ product, prices: ids });
	}
	return products;
}

async function setUpPortal({ stripe, products, isDry }) {
	const settings = {
		business_profile: { privacy_policy_url: `${SITE}/ochrana-osobnich-udaju`, terms_of_service_url: `${SITE}/obchodni-podminky` },
		default_return_url: `${SITE}/billing`,
		features: {
			customer_update: { enabled: true, allowed_updates: ["name", "email", "address", "phone"] },
			invoice_history: { enabled: true },
			payment_method_update: { enabled: true },
			// The app has its own page for it (app/(account)/billing/cancel).
			subscription_cancel: { enabled: false },
			subscription_update: {
				enabled: true,
				default_allowed_updates: ["price"],
				products,
				proration_behavior: "always_invoice",
				schedule_at_period_end: { conditions: [{ type: "decreasing_item_amount" }, { type: "shortening_interval" }] },
			},
		},
	};
	const { data } = await stripe.billingPortal.configurations.list({ active: true, limit: 100 });
	const base = data.find(({ is_default }) => is_default);
	// The first configuration an account gets is its default.
	if (!isDry) await (base ? stripe.billingPortal.configurations.update(base.id, settings) : stripe.billingPortal.configurations.create(settings));
	console.log(`${isDry ? "nastaví" : "hotovo "} zákaznický portál`);
}

function putInVercel(name, value) {
	const { status, stderr } = spawnSync("npx", ["--no-install", "vercel", "env", "add", name, "--environment", "production", "--sensitive", "--force", "--yes"], { input: value, encoding: "utf8" });
	if (status !== 0) throw new Error(`${name} se do Vercelu neuložil: ${stderr.trim().split("\n").at(-1)}`);
	console.log(`hotovo  ${name} ve Vercelu`);
}

async function setUpWebhook({ stripe, key, isDry }) {
	const url = `${SITE}/api/webhooks/stripe`;
	const { data } = await stripe.webhookEndpoints.list({ limit: 100 });
	if (data.some((endpoint) => endpoint.url === url)) {
		console.log("už je   webhook. Stripe jeho klíč podruhé neukáže přes API: když ve Vercelu chybí, webhook ve Stripe smažte a spusťte skript znovu.");
		return;
	}
	if (isDry) return console.log(`přidá   webhook ${url} a klíče do Vercelu`);
	putInVercel("STRIPE_SECRET_KEY", key);
	const endpoint = await stripe.webhookEndpoints.create({ url, enabled_events: EVENTS, api_version: API_VERSION });
	try {
		putInVercel("STRIPE_WEBHOOK_SECRET", endpoint.secret);
	} catch (error) {
		await stripe.webhookEndpoints.del(endpoint.id);
		throw error;
	}
	console.log("hotovo  webhook");
}

async function main() {
	const isLive = process.argv.includes("--live");
	const isDry = process.argv.includes("--dry");
	const name = isLive ? "STRIPE_LIVE_SECRET_KEY" : "STRIPE_SECRET_KEY";
	const key = process.env[name]?.trim() ?? "";
	if (!(isLive ? /^(sk|rk)_live_/ : /^(sk|rk)_test_/).test(key)) throw new Error(`${name} v .env.local chybí, nebo je z druhého režimu.`);
	const stripe = new Stripe(key);
	const products = await setUpPrices({ stripe, isDry });
	await setUpPortal({ stripe, products, isDry });
	if (isLive) await setUpWebhook({ stripe, key, isDry });
	if (isLive && !isDry) console.log("\nSmažte teď STRIPE_LIVE_SECRET_KEY z .env.local, dál je potřeba jen ve Vercelu.");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
	main().catch((error) => {
		console.error(error.message);
		process.exitCode = 1;
	});
}
