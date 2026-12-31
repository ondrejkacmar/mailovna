import { getAppUrl } from "../config.js";
import { MEASURING_COOKIE, isMeasuringOff } from "./analytics.js";

const DAY_SECONDS = 86_400;

// One browser stops being measured. Written by the server: Safari keeps a cookie written in the browser only for 7 days.
export function turnMeasuringOff(response, days = 365) {
	response.cookies.set(MEASURING_COOKIE, "off", { path: "/", maxAge: days * DAY_SECONDS, sameSite: "lax", secure: getAppUrl().startsWith("https:") });
	return response;
}

// The operator's own connections (MAILOVNA_OWN_IPS), whose visits aren't measured. PostHog can't leave them out itself:
// it drops the address first. For a day at a time, since an address moves on to someone else.
export function skipOwnVisits(request, response) {
	const addresses = (process.env.MAILOVNA_OWN_IPS ?? "").split(",").map((address) => address.trim()).filter(Boolean);
	if (!addresses.length || request.method !== "GET" || request.nextUrl.pathname.startsWith("/api/")) return response;
	if (request.headers.get("host") !== new URL(getAppUrl()).host || isMeasuringOff(request.headers.get("cookie"))) return response;
	const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim();
	return addresses.includes(address) ? turnMeasuringOff(response, 1) : response;
}
