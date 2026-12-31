import { siteExtensions as defaults } from "../site-extensions.js";
import { getAdminEmails, getAppUrl } from "../config.js";
import { FREE_EMAILS, areFreeEmailsOn } from "../free-emails.js";
import { SOURCE_URL } from "../site.js";
import { COOKIE_SETTINGS_HREF, MEASURING_PATH, isAnalyticsOn } from "./analytics.js";
import { COMPARISONS, COMPARISONS_PATH } from "./comparisons.js";
import { skipOwnVisits } from "./own-visits.js";
import { DNS_PATH, HOTELS_PATH, RESTAURANTS_PATH, SEARCH_PATHS } from "./pages.js";
import { IS_OPEN, START, START_PATH } from "./start.js";

const [name, ...address] = (process.env.MAILOVNA_OPERATOR ?? "").split(",");
const email = process.env.MAILOVNA_CONTACT_EMAIL?.trim();

// Mailovna's marketing site on the shared pages: next.config.mjs puts this module in lib/site-extensions.js' place.
// proxy.js imports it on every request, so nothing heavy belongs here.
export const siteExtensions = {
	...defaults,
	landingPath: "/uvod",
	publicPages: ["/", COMPARISONS_PATH, ...COMPARISONS.map(({ path }) => path), ...SEARCH_PATHS, "/kontakt", "/obchodni-podminky", "/ochrana-osobnich-udaju", "/dpa"],
	// The videos too: proxy.js lets only pictures and fonts past it.
	isPublicPath: (pathname) => ["/v2", START_PATH, "/waitlist", "/acceptable-use", "/pricing", "/odstoupeni-od-smlouvy", "/odstoupeni", MEASURING_PATH].includes(pathname),
	onProxyResponse: skipOwnVisits,
	headerLinks: [
		{ href: "/#funkce", label: "Funkce" },
		{ href: "/#cenik", label: "Ceník" },
		{ href: COMPARISONS_PATH, label: "Srovnání" },
	],
	headerAction: START,
	signupIntro:
		IS_OPEN && areFreeEmailsOn()
			? { title: "Vyzkoušejte Mailovnu zdarma", text: `${FREE_EMAILS.emails} e\u2011mailů na vyzkoušení, bez karty. Stačí e\u2011mail nebo účet Google.` }
			: null,
	// Ordering has to say it charges (Civil Code, § 1826a), and a subscription's button can't be worded: Stripe refuses
	// submit_type "pay" there. So the line at the button says it. The plan starts within the
	// 14 days to withdraw only because the customer asks for it (/obchodni-podminky, 7.5).
	checkoutMessage: `Objednávka zavazuje k platbě. Tarif se sám prodlužuje, dokud ho nezrušíte. Zaplacením souhlasíte s [obchodními podmínkami](${getAppUrl()}/obchodni-podminky) a žádáte, aby začal fungovat hned. Spotřebitel může do 14 dnů [odstoupit](${getAppUrl()}/odstoupeni-od-smlouvy).`,
	supportChatPath: "/kontakt",
	importGuides: [{ brand: "mailchimp", name: "Mailchimp", href: "/help/importing-contacts#mailchimp" }],
	// Imported only when Stripe calls: proxy.js loads this module on every request.
	onStripeEvent: async (event) => {
		const answer = await (await import("./order-confirmation.js")).confirmOrder(event);
		await (await import("./analytics-server.js")).countOrder(event);
		return answer;
	},
	// Only an admin who connected with OAuth, never an API key.
	addMcpTools: async (server, { user, connection }) => {
		if (!connection || !getAdminEmails().includes(String(user?.email).toLowerCase())) return;
		await (await import("./overview.js")).addOverviewTool(server, { user, connection });
	},
	sendGoalOnNextPage: async (goal) => (await import("./analytics-server.js")).sendGoal(goal),
	readCheckoutAttribution: async () => (await import("./analytics-server.js")).readAttribution(),
	footer: {
		tagline: "Česká služba na newslettery a emailing.",
		columns: [
			{
				title: "Produkt",
				links: [
					{ href: "/#funkce", label: "Funkce" },
					{ href: "/#cenik", label: "Ceník" },
					{ href: COMPARISONS_PATH, label: "Srovnání" },
					{ href: "/help/deliverability", label: "Doručitelnost" },
					{ href: "/help", label: "Nápověda" },
					{ href: "/docs/mcp", label: "MCP server" },
					{ href: "/docs", label: "API a MCP" },
					// The repository opens with sign-up at the latest: until then the code goes to whoever asks for it.
					IS_OPEN || !email
						? { href: SOURCE_URL, label: "Zdrojový kód", isExternal: true }
						: { href: `mailto:${email}?subject=Zdrojov%C3%BD%20k%C3%B3d%20Mailovny`, label: "Zdrojový kód na vyžádání", isExternal: true },
				],
			},
			{
				title: "Právní",
				links: [
					{ href: "/obchodni-podminky", label: "Obchodní podmínky" },
					{ href: "/ochrana-osobnich-udaju", label: "Ochrana osobních údajů" },
					{ href: "/dpa", label: "Zpracovatelská smlouva" },
					{ href: "/obchodni-podminky#refunds", label: "Vrácení peněz" },
					{ href: "/odstoupeni-od-smlouvy", label: "Odstoupení od smlouvy" },
					// A plain link: the cookie bar answers its click.
					...(isAnalyticsOn() ? [{ href: COOKIE_SETTINGS_HREF, label: "Nastavení cookies", isExternal: true }] : []),
				],
			},
			{
				title: "Články",
				links: [
					{ href: RESTAURANTS_PATH, label: "Restaurace a kavárny" },
					{ href: HOTELS_PATH, label: "Hotely a penziony" },
					{ href: DNS_PATH, label: "Jak nastavit DNS" },
				],
				below: {
					title: "Kontakt",
					links: [email ? { href: `mailto:${email}`, label: email, isExternal: true } : { href: "/kontakt", label: "Napište nám" }],
				},
			},
		],
		company: name.trim() ? { name: name.trim(), address: address.join(",").trim() } : null,
	},
	// Shows the site without MAILCHEAP_CLOUD and the keys it takes, locally and before sign-up opens: only ADMIN_EMAILS
	// sign in then.
	hasPublicSite: process.env.MAILOVNA_PRELAUNCH === "true",
};
