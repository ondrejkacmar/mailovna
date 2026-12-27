import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { after } from "next/server";
import { COOKIELESS_ID, GOAL_COOKIE, META_PIXEL_ID, POSTHOG_HOST, POSTHOG_KEY, hasConsentTo, isMeasuringOff, readCookie } from "@/lib/marketing/analytics";
import { getAppUrl } from "@/lib/config";
import { getPlan, parseLookupKey } from "@/lib/plans";
import { getStripe } from "@/lib/stripe";

const PIXEL_GOALS = { signup_completed: "CompleteRegistration" };
const VISITOR = "posthog_id";
const ID_PATTERN = /^[\w-]{10,64}$/;

// The id PostHog's cookie holds, only ever with consent to analytics.
export function readVisitorId(cookieHeader) {
	if (!POSTHOG_KEY || !hasConsentTo(cookieHeader, "analytics")) return null;
	try {
		const { distinct_id: id } = JSON.parse(readCookie(cookieHeader, `ph_${POSTHOG_KEY}_posthog`));
		return ID_PATTERN.test(id) ? id : null;
	} catch {
		return null;
	}
}

async function send(event) {
	try {
		const response = await fetch(`${POSTHOG_HOST}/i/v0/e/`, {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({ api_key: POSTHOG_KEY, ...event, properties: { ...event.properties, $process_person_profile: false } }),
			signal: AbortSignal.timeout(5_000),
		});
		if (!response.ok) console.error(`[analytics] PostHog answered ${response.status} to ${event.event}`);
	} catch (error) {
		console.error(`[analytics] ${event.event} didn't reach PostHog:`, error.message);
	}
}

// A step only the server sees. No name, email or account id goes with it. Without consent PostHog's servers make the
// same daily hash from the address and the browser as they do of the visit's pages, and drop both.
export async function sendGoal(name) {
	if (!POSTHOG_KEY && !META_PIXEL_ID) return;
	try {
		const request = await headers();
		const cookieHeader = request.get("cookie");
		if (META_PIXEL_ID && PIXEL_GOALS[name] && hasConsentTo(cookieHeader, "ads")) {
			(await cookies()).set(GOAL_COOKIE, PIXEL_GOALS[name], { path: "/", maxAge: 600, sameSite: "lax", secure: getAppUrl().startsWith("https:") });
		}
		if (!POSTHOG_KEY || isMeasuringOff(cookieHeader)) return;
		const visitorId = readVisitorId(cookieHeader);
		const properties = visitorId
			? { $ip: null, $geoip_disable: true }
			: {
					$cookieless_mode: true,
					$ip: request.get("x-forwarded-for")?.split(",")[0].trim(),
					$raw_user_agent: request.get("user-agent"),
					$host: new URL(getAppUrl()).host,
				};
		const event = { event: name, distinct_id: visitorId ?? COOKIELESS_ID, timestamp: new Date().toISOString(), properties };
		after(() => send(event));
	} catch (error) {
		console.error(`[analytics] ${name}:`, error.message);
	}
}

// Kept on the Checkout session, so the payment joins the visit that led to it.
export async function readAttribution() {
	if (!POSTHOG_KEY) return {};
	const visitorId = readVisitorId((await headers()).get("cookie"));
	return visitorId ? { [VISITOR]: visitorId } : {};
}

// The same payment told twice by Stripe has the same uuid and time, which PostHog counts once.
export async function countOrder(event) {
	if (!POSTHOG_KEY || event.type !== "checkout.session.completed") return;
	try {
		const session = event.data.object;
		if (session.mode !== "subscription" || !session.subscription) return;
		const subscription = await getStripe().subscriptions.retrieve(typeof session.subscription === "string" ? session.subscription : session.subscription.id);
		const { plan, interval } = parseLookupKey(subscription.items.data[0]?.price.lookup_key) ?? {};
		await send({
			event: "plan_started",
			uuid: toUuid(session.id),
			distinct_id: session.metadata?.[VISITOR] ?? randomUUID(),
			timestamp: new Date(event.created * 1000).toISOString(),
			properties: { plan: getPlan(plan)?.name ?? null, interval: interval ?? null, $ip: null, $geoip_disable: true },
		});
	} catch (error) {
		console.error("[analytics] plan_started:", error.message);
	}
}

function toUuid(value) {
	const hash = createHash("sha256").update(value).digest("hex");
	return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-5${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}
