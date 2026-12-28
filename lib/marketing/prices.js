// The planned prices, in CZK, until Stripe has them. The landing page and the app (i18n/cs/files/lib/plans.js) both
// read these, and the ids are the ones lib/plans.js has. The operator
// is not a VAT payer: nothing is added to them. There's no free plan: without one an account writes, designs and
// imports, and nothing goes out. Sized by subscribers, as Czech price lists are, with emails for an issue every week of
// the longest month.
export const EMAILS_PER_SUBSCRIBER = 5;
// Few plans, each clearly bigger than the last: the price per subscriber drops at every step. price is what a month costs
// paid monthly; paid yearly it's 199, 399, 649 and 1,299 Kč a month, the prices the page leads with.
export const PRICES = [
	{ id: "starter", name: "Start", price: 239, subscribers: 1_000 },
	{ id: "growth", name: "Tvůrce", price: 479, subscribers: 5_000, isRecommended: true },
	{ id: "pro", name: "Růst", price: 779, subscribers: 10_000 },
	{ id: "scale", name: "Profi", price: 1_559, subscribers: 30_000 },
].map((plan) => ({ ...plan, emails: plan.subscribers * EMAILS_PER_SUBSCRIBER }));

export const YEARLY_MONTHS_PAID = 10;

// What a month costs when the plan is paid yearly.
export const getYearlyMonth = (plan) => (plan.price * YEARLY_MONTHS_PAID) / 12;

// What a month costs at other services, paid yearly unless isMonthly, for a list of each size in COMPARED_SIZES,
// read from their public price lists on COMPARED_AT. Read them again before the date changes, and never leave a price here that a list no
// longer shows. The lists show them without VAT (netPrices), which their customers pay on top and Mailovna's don't:
// the pages compare what's really paid (prices). The headline compares lists of HEADLINE_SIZE.
export const COMPARED_SIZES = [1_000, 5_000, 10_000, 30_000];
export const HEADLINE_SIZE = 0;
export const COMPARED_AT = "28. 12. 2026";
const VAT = 0.21;
export const EURO = 24.52;
export const RIVALS = [
	{ name: "Ecomail", netPrices: [400, 840, 1_380, 2_990], note: "tarif Profi", href: "https://ecomail.cz/cenik/", isInHeadline: true },
	{ name: "SmartEmailing", netPrices: [250, 1_000, 2_000, 3_625], href: "https://www.smartemailing.cz/ceny/", isInHeadline: true },
	{ name: "Emailkampane.cz", netPrices: [290, 790, 1_690, 3_350], href: "https://www.emailkampane.cz/cenik", isInHeadline: true },
	// In euros, for the Essentials plan, which is only paid monthly: at the Czech National Bank's rate on COMPARED_AT.
	{
		name: "Mailchimp",
		listPrices: [24.78, 70.13, 102.85, 280.5],
		netPrices: [24.78, 70.13, 102.85, 280.5].map((price) => price * EURO),
		note: "tarif Essentials, měsíční platba",
		href: "https://mailchimp.com/pricing/marketing/?currency=EUR",
		isMonthly: true,
	},
].map((rival) => ({ ...rival, prices: rival.netPrices.map((price) => Math.round(price * (1 + VAT))) }));

export const getComparedPlan = (size) => PRICES.find((plan) => plan.subscribers >= COMPARED_SIZES[size]);

// Rounded down: the page never claims more than the prices say.
export const getSaving = (rival, size = HEADLINE_SIZE) => Math.floor(((rival.prices[size] - getYearlyMonth(getComparedPlan(size))) * 100) / rival.prices[size]);

const number = new Intl.NumberFormat("cs-CZ");

export const formatNumber = (value) => number.format(value);
export const formatPrice = (value) => `${number.format(value)}\u00a0Kč`;
// The price as the service's own list shows it, so a visitor finds it there.
const euros = new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "EUR" });
export const formatNetPrice = (rival, size = HEADLINE_SIZE) => `${rival.listPrices ? euros.format(rival.listPrices[size]) : formatPrice(rival.netPrices[size])} bez\u00a0DPH`;
// The Czech services the headline names, all paid yearly: a fourth symbol doesn't fit its line on a phone.
export const HOME_RIVALS = RIVALS.filter((rival) => rival.isInHeadline);

// The cheapest plan that covers a list sent to that many times a month; null above the largest.
export function findPrice(subscribers, sendsPerMonth) {
	return PRICES.find((plan) => plan.emails >= subscribers * sendsPerMonth && plan.subscribers >= subscribers) ?? null;
}
