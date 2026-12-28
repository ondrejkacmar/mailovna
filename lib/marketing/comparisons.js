import { FREE_EMAILS, areFreeEmailsOn } from "../free-emails.js";
import { EURO, PRICES, RIVALS, formatPrice } from "./prices.js";

// What each comparison page says, read from the service's own site on COMPARED_AT (lib/marketing/prices.js). A row is
// [feature, Mailovna's, theirs], each { has, text }: has true, false or null for a neutral
// fact. Say what they do better, and only what their pages state for the plan the prices are of: "neuvádí" means their
// feature list doesn't name it. Read them again before the date changes.
const yes = (text) => ({ has: true, text });
const no = (text) => ({ has: false, text });
const fact = (text) => ({ has: null, text });

const OURS = {
	emails: fact("5× počet odběratelů měsíčně"),
	trial: fact(areFreeEmailsOn() ? `${FREE_EMAILS.emails} e-mailů jednorázově, bez karty` : "Psaní bez placení, odesílání s tarifem"),
	vat: fact("Nejsme plátci DPH, nic nepřičítáme"),
	website: yes("V každém tarifu"),
	automations: yes("V každém tarifu"),
	segments: yes("V každém tarifu"),
	forms: yes("V každém tarifu"),
	agents: yes("Píše, plánuje i odesílá"),
	api: yes("V každém tarifu"),
	writer: no("Jen přes připojeného asistenta"),
	abTests: no("Ne"),
	shops: no("Ne"),
	phone: no("Ne"),
};

const getRows = (theirs) => [
	["E-maily v ceně", OURS.emails, theirs.emails],
	["Vyzkoušení", OURS.trial, theirs.trial],
	["DPH", OURS.vat, theirs.vat],
	["Web s archivem newsletterů", OURS.website, theirs.website],
	["Automatizace", OURS.automations, theirs.automations],
	["Segmenty", OURS.segments, theirs.segments],
	["Přihlašovací formuláře", OURS.forms, theirs.forms],
	["Připojení ChatGPT a Claude (MCP)", OURS.agents, theirs.agents],
	["API", OURS.api, theirs.api],
	["AI přímo v aplikaci", OURS.writer, theirs.writer],
	["A/B testy", OURS.abTests, theirs.abTests],
	["Napojení na e‑shop", OURS.shops, theirs.shops],
	["Podpora po telefonu", OURS.phone, theirs.phone],
];

const VAT = fact("Ceny v ceníku jsou bez DPH, přičítá se 21\u00a0%");
const NOT_LISTED = fact("V přehledu funkcí neuvádí");

export const COMPARISONS = [
	{
		slug: "ecomail",
		name: "Ecomail",
		summary: "Ecomail umí víc pro e‑shopy a má vlastního AI agenta. Mailovna se soustředí jen na newslettery a stojí méně.",
		choose: {
			theirs: ["Máte e‑shop a chcete opuštěné košíky a doporučování produktů", "Posíláte také SMS", "Máte do 200 kontaktů a stačí vám tarif zdarma"],
			ours: ["Píšete newsletter a e‑shop neřešíte", "Chcete k newsletteru i web s archivem", "Vystačíte s jedním newsletterem týdně"],
		},
		rows: getRows({
			emails: yes("Neomezeně"),
			trial: yes("Zdarma do 200 kontaktů"),
			vat: VAT,
			website: NOT_LISTED,
			automations: yes("Ano, podle nákupů od Marketer+"),
			segments: yes("Ano"),
			forms: yes("Statické, vysouvací a vyskakovací"),
			agents: yes("Ano"),
			api: yes("Ano"),
			writer: yes("Agent EMA"),
			abTests: yes("Ano"),
			shops: no("Až od tarifu Marketer+"),
			phone: yes("Ano, i chat a e‑mail"),
		}),
		notes: ["Ceny jsou za tarif Profi. Napojení na e‑shop, opuštěný košík a automatizace podle nákupů jsou až v dražším tarifu Marketer+.", "Placený tarif má u Ecomailu minimální dobu 3 měsíce."],
	},
	{
		slug: "smartemailing",
		name: "SmartEmailing",
		summary: "SmartEmailing je silný ve statistikách a v prodeji přes e‑mail. Mailovna je jednodušší a s přibývajícími kontakty zdražuje pomaleji.",
		choose: {
			theirs: ["Potřebujete vědět, kolik který e‑mail vydělal", "Chcete testovat varianty předmětů a obsahu", "Chcete podporu na telefonu"],
			ours: ["Píšete newsletter a e‑shop neřešíte", "Chcete k newsletteru i web s archivem", "Seznam vám roste a hlídáte cenu"],
		},
		rows: getRows({
			emails: fact("Limit v ceníku neuvádí"),
			trial: yes("14 dní zdarma"),
			vat: VAT,
			website: NOT_LISTED,
			automations: yes("Bez omezení"),
			segments: yes("Ano, i podle chování"),
			forms: yes("Statické, vysouvací a vyskakovací"),
			agents: fact("Hlavně statistiky a reporty"),
			api: yes("Ano"),
			writer: yes("Psaní textů v editoru"),
			abTests: yes("Předmět, obsah i čas"),
			shops: yes("Ano, v ceně"),
			phone: yes("Ano, i e‑mailem"),
		}),
		notes: ["SmartEmailing má jeden tarif se všemi funkcemi, cena roste s počtem kontaktů."],
	},
	{
		slug: "emailkampane",
		name: "Emailkampane.cz",
		summary: "Emailkampane.cz umí víc pro firmy a e‑shopy a do 500 kontaktů jsou zdarma. Mailovna se soustředí jen na newslettery a stojí méně.",
		choose: {
			theirs: ["Máte do 500 kontaktů a stačí vám 2 000 e‑mailů měsíčně zdarma", "Máte e‑shop a chcete opuštěné košíky", "Chcete v aplikaci psát texty a tvořit obrázky s AI"],
			ours: ["Píšete newsletter a e‑shop neřešíte", "Chcete k newsletteru i web s archivem", "Seznam vám roste a hlídáte cenu"],
		},
		rows: getRows({
			emails: yes("50\u00a0000 měsíčně, u větších tarifů víc"),
			trial: yes("Zdarma do 500 kontaktů"),
			vat: VAT,
			website: NOT_LISTED,
			automations: yes("Ano"),
			segments: yes("Ano"),
			forms: yes("Ano"),
			agents: yes("Ano"),
			api: yes("Ano"),
			writer: yes("Asistentka Lucie"),
			abTests: yes("Ano, s AI"),
			shops: yes("Ano"),
			phone: yes("Ano, i online"),
		}),
		notes: ["Tarif zdarma má Emailkampane.cz do 500 kontaktů a 2\u00a0000 e‑mailů měsíčně."],
	},
	{
		slug: "mailchimp",
		name: "Mailchimp",
		summary: "Mailchimp umí víc pro e‑shopy a má stovky napojení, ale česky ne. Mailovna je celá v češtině, platíte v korunách a stojí méně.",
		choose: {
			theirs: ["Máte e‑shop na Shopify nebo WooCommerce", "Chcete testovat varianty předmětů a obsahu", "Vystačíte s 250 kontakty a 500 e‑maily měsíčně zdarma"],
			ours: ["Chcete aplikaci i podporu v češtině", "Nechcete platit za kontakty, které se odhlásily", "Seznam vám roste a hlídáte cenu"],
		},
		rows: [
			["Aplikace v češtině", yes("Ano, i podpora"), no("Ne, je v angličtině a pěti dalších jazycích")],
			["Co se počítá do limitu", fact("Jen aktivní odběratelé"), fact("I odhlášení a kontakty bez odběru")],
			...getRows({
				emails: yes("10× limit kontaktů měsíčně"),
				trial: yes("Zdarma do 250 kontaktů, placené tarify na 14 dní"),
				vat: fact("Ceny v ceníku jsou bez DPH, firmám s platným DIČ pro DPH ji nepřičítá"),
				website: yes("Stránka s posledními 20 e‑maily"),
				automations: yes("Do 4 kroků, delší od tarifu Standard"),
				segments: yes("Základní, pokročilé od tarifu Standard"),
				forms: yes("Ano, i vyskakovací"),
				agents: yes("Ano, i plánování a odesílání"),
				api: yes("Ano"),
				writer: no("Až od tarifu Standard"),
				abTests: yes("Ano"),
				shops: yes("Shopify, WooCommerce a další"),
				phone: no("Až v tarifu Premium"),
			}),
		],
		notes: [
			`Ceny jsou za tarif Essentials. Platí se jen měsíčně, u Mailovny počítáme roční platbu. Při měsíční platbě stojí Mailovna podle tarifu ${PRICES.map(({ price }) => formatPrice(price)).join(", ")}.`,
			`Ceník je v eurech, přepočítali jsme ho kurzem ČNB ${EURO.toLocaleString("cs-CZ")}\u00a0Kč za euro.`,
			"U tarifů nad 5\u00a0000 kontaktů dává Mailchimp novým zákazníkům na první rok slevu 15\u00a0%, v cenách není započítaná.",
		],
		moving: {
			title: "Přecházíte z\u00a0Mailchimpu?",
			text: "Stáhněte si z Mailchimpu export kontaktů a nahrajte do Mailovny celý ZIP, rozbalovat ho nemusíte. Jména, štítky i data přihlášení zůstanou a odhlášení lidé zůstanou odhlášení.",
			href: "/help/importing-contacts#mailchimp",
			label: "Jak přenést kontakty",
		},
	},
].map((comparison) => ({ ...comparison, path: `/srovnani/${comparison.slug}`, rival: RIVALS.find(({ name }) => name === comparison.name) }));

export const COMPARISONS_PATH = "/srovnani";
export const getComparison = (slug) => COMPARISONS.find((comparison) => comparison.slug === slug) ?? null;
