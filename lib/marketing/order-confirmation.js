import "server-only";
import { getAppUrl } from "@/lib/config";
import { getOperator } from "@/lib/marketing/operator";
import { formatPrice } from "@/lib/marketing/prices";
import { sendPlatformEmail } from "@/lib/platform-email";
import { getPlan, parseLookupKey } from "@/lib/plans";
import { escapeHtml } from "@/lib/render-email";
import { getStripe } from "@/lib/stripe";

// The contract in a form the customer keeps: what they ordered, how to withdraw, and the terms as they read that day.
const DOCUMENTS = [
	{ path: "/obchodni-podminky", title: "Obchodní podmínky" },
	{ path: "/dpa", title: "Zpracovatelská smlouva" },
];
const SENT_AT = "orderConfirmationSentAt";

const formatDay = (seconds) => new Date(seconds * 1000).toLocaleDateString("cs-CZ", { dateStyle: "long", timeZone: "Europe/Prague" });

// The page's own text without the site's styles and scripts: only links keep an attribute, their address in full.
export function toPlainHtml(page, baseUrl) {
	const main = /<main[^>]*>([\s\S]*?)<\/main>/.exec(page)?.[1];
	if (!main) return null;
	return main
		.replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1>/g, "")
		.replace(/<!--[\s\S]*?-->/g, "")
		.replace(/<([a-z][a-z0-9]*)([^>]*)>/g, (tag, name, attributes) => {
			const href = name === "a" && /\shref="([^"]*)"/.exec(attributes)?.[1];
			if (!href || href.startsWith("#")) return `<${name}>`;
			return `<a href="${href.startsWith("/") ? baseUrl + href : href}">`;
		});
}

async function readDocument({ path, title }) {
	const url = `${getAppUrl()}${path}`;
	try {
		const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
		const html = response.ok ? toPlainHtml(await response.text(), getAppUrl()) : null;
		if (html) return { url, title, html };
		console.error(`[order] ${path} answered ${response.status} without its text`);
	} catch (error) {
		console.error(`[order] Couldn't read ${path}:`, error.message);
	}
	return { url, title, html: null };
}

function describeOrder({ session, subscription }) {
	const [item] = subscription.items.data;
	const { plan: planId, interval } = parseLookupKey(item.price.lookup_key) ?? {};
	const plan = getPlan(planId);
	if (!plan) return null;
	const isYearly = interval === "year";
	return [
		["Tarif", `Mailovna ${plan.name}, ${isYearly ? "roční" : "měsíční"} platba`],
		["Zaplaceno", formatPrice(session.amount_total / 100)],
		["Objednáno", formatDay(session.created)],
		["Zaplacené období končí", formatDay(item.current_period_end)],
		["Potom", `${formatPrice(item.price.unit_amount / 100)} za každý další ${isYearly ? "rok" : "měsíc"}, dokud tarif nezrušíte`],
	];
}

function writeEmail({ rows, documents, operator }) {
	const billing = `${getAppUrl()}/billing`;
	const contact = operator.email ?? "";
	const cancel = "Tarif zrušíte kdykoli na stránce Platby. Najdete tam i doklady.";
	const withdraw = `Jste-li spotřebitel, můžete od smlouvy do 14 dnů od objednávky odstoupit bez udání důvodu a vrátíme vám celou částku. Odstoupíte online na ${getAppUrl()}/odstoupeni-od-smlouvy nebo zprávou na ${contact}. Vzorový formulář je na konci podmínek.`;
	const terms = "Znění podmínek platné v den objednávky najdete níže. E-mail si uschovejte.";
	const seller = operator.name ? `Prodávající: ${operator.name}` : "";
	const cell = "padding:8px 0;border-top:1px solid #e4e4e7;vertical-align:top";
	return {
		text: [
			"Dobrý den,",
			"děkujeme za objednávku.",
			rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
			`${cancel}\n${billing}`,
			withdraw,
			documents.map(({ title, url }) => `${title}: ${url}`).join("\n"),
			seller,
		]
			.filter(Boolean)
			.join("\n\n"),
		html: `<div lang="cs" style="max-width:600px;margin:0 auto;padding:32px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;line-height:1.6;color:#18181b"><p style="margin:0 0 20px">Dobrý den,<br>děkujeme za objednávku.</p><table style="width:100%;border-collapse:collapse;font-size:15px">${rows
			.map(([label, value]) => `<tr><td style="${cell};padding-right:16px;color:#71717a">${label}</td><td style="${cell}">${escapeHtml(value)}</td></tr>`)
			.join("")}</table><p style="margin:20px 0 0">${cancel.replace("stránce Platby", `stránce <a href="${billing}" style="color:#18181b">Platby</a>`)}</p><p style="margin:16px 0 0">${escapeHtml(withdraw)}</p><p style="margin:16px 0 0">${terms}</p><p style="margin:16px 0 0;color:#71717a">${escapeHtml(seller)}</p>${documents
			.map(({ title, url, html }) => `<div style="margin-top:32px;padding-top:24px;border-top:1px solid #e4e4e7;font-size:13px;color:#3f3f46">${html ?? `<p><a href="${url}">${title}</a></p>`}</div>`)
			.join("")}</div>`,
	};
}

// Once per order: the session keeps when it went, since Stripe can deliver an event twice.
export async function confirmOrder(event) {
	if (event.type !== "checkout.session.completed") return {};
	// Without an operator there's no seller to write for: a server that isn't Mailovna's.
	if (!getOperator().name) return {};
	const session = await getStripe().checkout.sessions.retrieve(event.data.object.id);
	const to = session.customer_details?.email ?? session.customer_email;
	if (session.mode !== "subscription" || !session.subscription || !to || session.metadata?.[SENT_AT]) return {};

	const subscription = await getStripe().subscriptions.retrieve(typeof session.subscription === "string" ? session.subscription : session.subscription.id);
	const rows = describeOrder({ session, subscription });
	if (!rows) return {};
	const documents = await Promise.all(DOCUMENTS.map(readDocument));
	await sendPlatformEmail({ to, subject: "Potvrzení objednávky Mailovny", ...writeEmail({ rows, documents, operator: getOperator() }) });
	try {
		await getStripe().checkout.sessions.update(session.id, { metadata: { [SENT_AT]: new Date().toISOString() } });
	} catch (error) {
		// The email is out: failing here would only send it again.
		console.error(`[order] Couldn't mark ${session.id} as confirmed:`, error.message);
	}
	return { orderConfirmed: true };
}
