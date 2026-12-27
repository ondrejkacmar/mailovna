import { CONSENT_COOKIE, CONSENT_DAYS, GOAL_COOKIE, MEASURING_COOKIE, POSTHOG_HOST, cleanProperties, hasConsentTo, isMeasuringOff, isPlainUrl, needsAnswer, readConsent, readCookie, writeConsent } from "@/lib/marketing/analytics";

// The browser's side of lib/marketing/analytics.js. The keys come from the server, as props.
const listeners = new Set();
let isAsking = false;
let posthogLoading = null;

export function subscribeToConsent(listener) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

export const getConsent = () => readConsent(document.cookie);
export const isAllowed = (purpose) => hasConsentTo(document.cookie, purpose);
export const shouldAsk = (purposes) => isAsking || (!isMeasuringOff(document.cookie) && needsAnswer(getConsent(), purposes));
export const isAskedAgain = () => isAsking;

export function askAgain() {
	isAsking = true;
	listeners.forEach((listener) => listener());
}

function writeCookie(name, value, days) {
	document.cookie = `${name}=${value}; path=/; max-age=${days * 86_400}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
}

// consent: { analytics, ads }, each true or false, only the purposes asked about.
export async function answerConsent(consent, { posthogKey }) {
	const before = getConsent() ?? {};
	writeCookie(CONSENT_COOKIE, writeConsent(consent), Object.values(consent).includes(true) ? CONSENT_DAYS.granted : CONSENT_DAYS.denied);
	if (Object.values(consent).includes(true)) writeCookie(MEASURING_COOKIE, "", 0);
	isAsking = false;
	listeners.forEach((listener) => listener());
	const withdrawn = Object.keys(before).filter((purpose) => before[purpose] && !consent[purpose]);
	if (Boolean(before.analytics) !== Boolean(consent.analytics) && posthogKey) {
		const posthog = await loadPosthog(posthogKey).catch(() => null);
		// Names the page the visitor came to, so where they came from isn't lost with the visit before the answer.
		if (consent.analytics) posthog?.opt_in_capturing({ captureEventName: "cookies_accepted" });
		else posthog?.opt_out_capturing();
	}
	if (withdrawn.length === 0) return;
	withdrawn.forEach(forgetVisitor);
	// Meta's pixel can't be stopped once it runs.
	location.reload();
}

const STORED = { analytics: /^(ph_|__ph_)/, ads: new RegExp(`^(_fb[pc]|${GOAL_COOKIE})$`) };

function forgetVisitor(purpose) {
	const names = document.cookie.split(";").map((part) => part.split("=")[0].trim());
	const domains = ["", ...location.hostname.split(".").map((_, index, parts) => `; domain=.${parts.slice(index).join(".")}`)];
	for (const name of names.filter((name) => STORED[purpose].test(name))) {
		for (const domain of domains) document.cookie = `${name}=; path=/; max-age=0${domain}`;
	}
	for (const storage of [localStorage, sessionStorage]) {
		for (const key of Object.keys(storage)) if (STORED[purpose].test(key)) storage.removeItem(key);
	}
}

// Without consent it stores nothing in the browser and counts by a daily hash. Only what's named here is sent: no
// clicks, recordings or texts of its own accord.
function loadPosthog(key) {
	posthogLoading ??= import("posthog-js/dist/module.slim.js").then(({ default: posthog }) => {
		// PostHog keeps the answer too: once Mailovna's own runs out, its copy mustn't outlive it.
		if (!isAllowed("analytics")) forgetVisitor("analytics");
		posthog.init(key, {
			api_host: POSTHOG_HOST,
			defaults: "2026-08-30",
			cookieless_mode: "on_reject",
			opt_out_capturing_by_default: true,
			person_profiles: "identified_only",
			cross_subdomain_cookie: false,
			autocapture: false,
			rageclick: false,
			capture_pageview: false,
			capture_pageleave: true,
			capture_heatmaps: false,
			capture_dead_clicks: false,
			capture_performance: false,
			capture_exceptions: false,
			disable_session_recording: true,
			disable_surveys: true,
			disable_external_dependency_loading: true,
			advanced_disable_flags: true,
			before_send: (event) => {
				if (!event || isMeasuringOff(document.cookie)) return null;
				const options = { hasConsent: isAllowed("analytics") };
				for (const part of ["properties", "$set", "$set_once"]) if (event[part]) event[part] = cleanProperties(event[part], options);
				return event;
			},
		});
		if (isAllowed("analytics")) posthog.opt_in_capturing({ captureEventName: false });
		return posthog;
	});
	return posthogLoading;
}

export async function capture(key, name, properties) {
	if (!key) return;
	if (isMeasuringOff(document.cookie)) return forgetVisitor("analytics");
	try {
		(await loadPosthog(key)).capture(name, properties);
	} catch {
		// An ad blocker's: nothing to measure.
	}
}

// Meta's own snippet, without the clicks and forms it would read by itself.
function loadPixel(id) {
	if (window.fbq) return;
	const fbq = (window.fbq = window._fbq = (...args) => (fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args)));
	Object.assign(fbq, { push: fbq, loaded: true, version: "2.0", queue: [], disablePushState: true });
	const script = document.createElement("script");
	script.async = true;
	script.src = "https://connect.facebook.net/en_US/fbevents.js";
	document.head.append(script);
	fbq("set", "autoConfig", false, id);
	fbq("init", id);
}

export function trackPixel(id, name) {
	if (!id || !isAllowed("ads") || !isPlainUrl(location.href)) return;
	loadPixel(id);
	window.fbq("track", name);
}

// The new account the server wrote down (lib/marketing/analytics-server.js), once.
export function trackPixelGoal(id) {
	const name = readCookie(document.cookie, GOAL_COOKIE);
	if (!name) return;
	writeCookie(GOAL_COOKIE, "", 0);
	trackPixel(id, name);
}
