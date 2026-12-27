// What the public site and sign-up measure: PostHog, and Meta's pixel. Without a key there's no analytics and no cookie
// bar. Neither ever runs in the dashboard, on newsletters' websites or in their emails.
export const POSTHOG_KEY = process.env.MAILOVNA_POSTHOG_KEY?.trim() || null;
export const META_PIXEL_ID = process.env.MAILOVNA_META_PIXEL_ID?.trim() || null;
export const POSTHOG_HOST = "https://eu.i.posthog.com";
export const isAnalyticsOn = () => Boolean(POSTHOG_KEY || META_PIXEL_ID);

export const CONSENT_COOKIE = "mailovna_consent";
// Each asked for on its own: a yes to one says nothing about the other.
export const PURPOSES = ["analytics", "ads"];
// Someone who said no isn't asked again for half a year, as the Czech data protection office recommends.
export const CONSENT_DAYS = { granted: 365, denied: 182 };
// A sign-up for Meta's pixel, which only runs in the browser. Written only with consent to ads.
export const GOAL_COOKIE = "mailovna_goal";

// The footer's link. The cookie bar opens on it (components/marketing/BarCookies.jsx).
export const COOKIE_SETTINGS_HREF = "#cookie-settings";

// Turns measuring off in one browser (app/(site)/nemerit).
export const MEASURING_PATH = "/nemerit";
export const MEASURING_COOKIE = "mailovna_measuring";

// A visitor PostHog tells apart by a hash its servers make and forget every day.
export const COOKIELESS_ID = "$posthog_cookieless";

export function readCookie(cookies, name) {
	for (const part of String(cookies ?? "").split(";")) {
		const [key, ...value] = part.split("=");
		if (key.trim() !== name) continue;
		try {
			return decodeURIComponent(value.join("=").trim());
		} catch {
			return null;
		}
	}
	return null;
}

// The purposes the visitor was asked about, each true or false, or null before any answer.
export function readConsent(cookies) {
	const answers = String(readCookie(cookies, CONSENT_COOKIE) ?? "")
		.split(".")
		.map((part) => part.split("-"))
		.filter(([purpose, answer, ...rest]) => PURPOSES.includes(purpose) && ["yes", "no"].includes(answer) && !rest.length);
	return answers.length ? Object.fromEntries(answers.map(([purpose, answer]) => [purpose, answer === "yes"])) : null;
}

export const writeConsent = (consent) => Object.entries(consent).map(([purpose, isAllowed]) => `${purpose}-${isAllowed ? "yes" : "no"}`).join(".");

export const isMeasuringOff = (cookies) => readCookie(cookies, MEASURING_COOKIE) === "off";

export const hasConsentTo = (cookies, purpose) => !isMeasuringOff(cookies) && readConsent(cookies)?.[purpose] === true;

// Again once there's something new to ask about, except for someone who refused everything.
export function needsAnswer(consent, purposes) {
	if (!consent) return true;
	return Object.values(consent).includes(true) && purposes.some((purpose) => !(purpose in consent));
}

const isMeasuredParam = (name) => name.startsWith("utm_") || name === "start";

// Any other query can hold a token, an email or where someone was going.
export function cleanUrl(value) {
	if (typeof value !== "string" || !URL.canParse(value)) return value;
	const url = new URL(value);
	if (!/^https?:$/.test(url.protocol)) return value;
	for (const name of [...url.searchParams.keys()]) if (!isMeasuredParam(name)) url.searchParams.delete(name);
	url.hash = "";
	return url.href;
}

// Meta's pixel reads the address by itself, so it stays off a page whose address says more. Its own fbclid may stay.
export function isPlainUrl(value) {
	return [...new URL(value).searchParams.keys()].every((name) => isMeasuredParam(name) || name === "fbclid");
}

// The ids ads put in links name one click, so they go only with consent.
const CLICK_IDS = ["fbclid", "gclid", "gclsrc", "dclid", "gbraid", "wbraid", "msclkid", "twclid", "ttclid", "li_fat_id", "igshid", "mc_cid", "epik", "qclid", "sccid", "irclid", "rdt_cid", "_kx"];

export function cleanProperties(properties, { hasConsent }) {
	return Object.fromEntries(
		Object.entries(properties ?? {})
			.filter(([name]) => hasConsent || !CLICK_IDS.includes(name.replace(/^\$?(initial_|session_entry_)?/, "")))
			.map(([name, value]) => [name, cleanUrl(value)])
	);
}
