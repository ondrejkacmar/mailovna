import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { afterEach, describe, test } from "node:test";

process.env.MAILOVNA_POSTHOG_KEY = "phc_test";
const { cleanProperties, cleanUrl, hasConsentTo, isMeasuringOff, isPlainUrl, needsAnswer, readConsent, writeConsent } = await import("../lib/marketing/analytics.js");
const { countOrder, readVisitorId } = await import("../lib/marketing/analytics-server.js");

const VISITOR_ID = "0199f0aa-1111-7222-8333-444455556666";
const posthogCookie = `ph_phc_test_posthog=${encodeURIComponent(JSON.stringify({ distinct_id: VISITOR_ID }))}`;

test("an address keeps where the visit came from and nothing else", () => {
	assert.equal(cleanUrl("https://mailovna.cz/signin?start&next=/join/token&utm_source=instagram#x"), "https://mailovna.cz/signin?start=&utm_source=instagram");
	assert.equal(cleanUrl("https://mailovna.cz/waitlist?token=secret&email=a@example.com"), "https://mailovna.cz/waitlist");
	assert.equal(cleanUrl("cenik"), "cenik");
	assert.ok(isPlainUrl("https://mailovna.cz/?utm_source=facebook&fbclid=1"));
	assert.ok(!isPlainUrl("https://mailovna.cz/signin?next=/join/token"));
});

test("ad click ids go only with consent", () => {
	const properties = { $current_url: "https://mailovna.cz/?fbclid=1&utm_source=ig", fbclid: "1", $session_entry_gclid: "2", $initial_ttclid: "3", utm_source: "ig" };
	assert.deepEqual(cleanProperties(properties, { hasConsent: false }), { $current_url: "https://mailovna.cz/?utm_source=ig", utm_source: "ig" });
	assert.equal(cleanProperties(properties, { hasConsent: true }).fbclid, "1");
});

test("only a known answer is an answer", () => {
	assert.deepEqual(readConsent("a=1; mailovna_consent=analytics-yes.ads-no"), { analytics: true, ads: false });
	assert.deepEqual(readConsent("mailovna_consent=analytics-no; b=2"), { analytics: false });
	for (const cookies of [undefined, "", "mailovna_consent=granted", "mailovna_consent=ads-maybe", "xmailovna_consent=ads-yes"]) assert.equal(readConsent(cookies), null);
	for (const consent of [{ analytics: true, ads: false }, { ads: true }]) assert.deepEqual(readConsent(`mailovna_consent=${writeConsent(consent)}`), consent);
});

test("the bar comes back for a purpose never asked about, but not to someone who refused", () => {
	const both = ["analytics", "ads"];
	assert.ok(needsAnswer(null, ["analytics"]));
	assert.ok(needsAnswer({ analytics: true }, both), "ads are new");
	assert.ok(!needsAnswer({ analytics: true }, ["analytics"]));
	assert.ok(!needsAnswer({ analytics: true, ads: false }, both));
	assert.ok(!needsAnswer({ analytics: false }, both));
});

test("PostHog's id is read only with consent to analytics, and only when it looks like one", () => {
	assert.equal(readVisitorId(`mailovna_consent=analytics-yes.ads-no; ${posthogCookie}`), VISITOR_ID);
	assert.equal(readVisitorId(`mailovna_consent=analytics-no.ads-yes; ${posthogCookie}`), null);
	assert.equal(readVisitorId(posthogCookie), null);
	assert.equal(readVisitorId("mailovna_consent=analytics-yes; ph_phc_test_posthog=%7Bbroken"), null);
	assert.equal(readVisitorId(`mailovna_consent=analytics-yes; ph_phc_test_posthog=${encodeURIComponent('{"distinct_id":"<script>"}')}`), null);
});

describe("orders", () => {
	const realFetch = globalThis.fetch;
	afterEach(() => (globalThis.fetch = realFetch));

	test("nothing is sent for other events or one-off payments", async () => {
		globalThis.fetch = () => assert.fail("nothing to send");
		await countOrder({ type: "invoice.paid", data: { object: {} } });
		await countOrder({ type: "checkout.session.completed", data: { object: { id: "cs_1", mode: "payment" } } });
	});
});

test("the pages measured name themselves, and the dashboard doesn't", async () => {
	const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
	assert.match(await read("app/(site)/layout.js"), /<SiteAnalytics page="site" \/>/);
	assert.match(await read("app/signin/page.js"), /<SiteAnalytics page="signin" \/>/);
	for (const path of ["components/LayoutDashboard.jsx", "app/admin/layout.js", "app/welcome/page.js", "app/oauth/consent/page.js"]) {
		assert.doesNotMatch(await read(path), /<SiteAnalytics[^>]*page=/, path);
	}
});

test("a browser that turned measuring off counts as one without consent and isn't told apart", () => {
	const cookies = `mailovna_consent=analytics-yes; mailovna_measuring=off; ${posthogCookie}`;
	assert.ok(isMeasuringOff(cookies));
	assert.ok(!hasConsentTo(cookies, "analytics"));
	assert.equal(readVisitorId(cookies), null);
	assert.ok(!isMeasuringOff("mailovna_measuring="));
});

test("the operator's own address turns measuring off for a day, on the app's host alone", async (t) => {
	const { NextRequest, NextResponse } = await import("next/server");
	const { skipOwnVisits } = await import("../lib/marketing/own-visits.js");
	const before = { APP_URL: process.env.APP_URL, MAILOVNA_OWN_IPS: process.env.MAILOVNA_OWN_IPS };
	t.after(() => Object.entries(before).forEach(([name, value]) => (value === undefined ? delete process.env[name] : (process.env[name] = value))));
	Object.assign(process.env, { APP_URL: "https://app.example.com", MAILOVNA_OWN_IPS: "192.0.2.1, 192.0.2.2" });
	const visit = ({ ip = "192.0.2.2", host = "app.example.com", path = "/", cookie = "" } = {}) =>
		skipOwnVisits(new NextRequest(`https://${host}${path}`, { headers: { host, cookie, "x-forwarded-for": ip } }), NextResponse.next()).cookies.get("mailovna_measuring");
	assert.equal(visit().value, "off");
	assert.equal(visit().maxAge, 86_400);
	assert.equal(visit({ ip: "192.0.2.3" }), undefined);
	assert.equal(visit({ ip: "192.0.2.3, 192.0.2.2" }), undefined);
	assert.equal(visit({ host: "news.example.com" }), undefined);
	assert.equal(visit({ path: "/api/health" }), undefined);
	// Turned off for a year already: a day wouldn't be longer.
	assert.equal(visit({ cookie: "mailovna_measuring=off" }), undefined);
	process.env.MAILOVNA_OWN_IPS = "";
	assert.equal(visit(), undefined);
});
