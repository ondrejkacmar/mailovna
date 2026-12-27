"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { getSignupProblem } from "@/lib/contacts";
import { isFromPage } from "@/lib/link-pages";
import { isWaitlistOpen } from "@/lib/marketing/operator";
import { joinWaitlist, leaveWaitlist, sendWaitlistWelcome } from "@/lib/marketing/waitlist";
import { getClientIp, isRateLimited } from "@/lib/rate-limit";
import { MAX_FORM_AGE_MS, MIN_FILL_MS, createSubscribeToken, readSubscribeToken } from "@/lib/signup-form-token";
import { normalizeEmail } from "@/lib/validation";

const FORM = "mailovna-waitlist";
const TOKENS_PER_IP = { name: "waitlist-token-ip", limit: 60, window: "10 m" };
const PER_IP = { name: "waitlist-ip", limit: 5, window: "10 m" };
const PER_TOKEN = { name: "waitlist-token", limit: 1, window: "1 d" };
const LINKS_PER_IP = { name: "waitlist-link-ip", limit: 20, window: "10 m" };
const TOO_MANY = "Z vaší sítě přišlo moc pokusů. Zkuste to za pár minut.";
const RELOAD = "Odeslání se nepovedlo. Načtěte stránku znovu a zkuste to ještě jednou.";

// Asked for once someone starts filling in the form, as the page is static (like app/archive/actions.js).
export async function startWaitlist() {
	if (await isRateLimited({ ...TOKENS_PER_IP, key: getClientIp(await headers()) })) return { error: TOO_MANY };
	return { token: createSubscribeToken(FORM), wait: MIN_FILL_MS };
}

// The answer is the same whether or not the address is on the list already.
export async function joinWaitlistAction(_state, formData) {
	if (formData.get("website")) return { ok: true };
	if (!isWaitlistOpen()) return { error: "Seznam zájemců teď není otevřený." };
	const email = normalizeEmail(formData.get("email"));
	if (!email) return { error: "Zadejte platný e-mail, třeba jana@example.com." };

	const requestHeaders = await headers();
	if (!isFromPage(requestHeaders)) return { error: RELOAD };
	const token = readSubscribeToken(formData.get("token"), { slug: FORM });
	if (!token || token.age > MAX_FORM_AGE_MS) return { error: RELOAD };
	if (token.age < MIN_FILL_MS) return { error: "Počkejte vteřinu a zkuste to znovu." };
	if (await isRateLimited({ ...PER_IP, key: getClientIp(requestHeaders) })) return { error: TOO_MANY };
	const problem = await getSignupProblem(email);
	if (problem) return { error: problem };
	if (await isRateLimited({ ...PER_TOKEN, key: token.id })) return { error: RELOAD };

	const signup = await joinWaitlist(email);
	if (signup) {
		after(() => sendWaitlistWelcome(signup).catch((error) => console.error(`[waitlist] Email for ${signup._id} failed:`, error.message)));
	}
	return { ok: true };
}

export async function leaveWaitlistAction(formData) {
	const isBusy = await isRateLimited({ ...LINKS_PER_IP, key: getClientIp(await headers()) });
	const isDeleted = !isBusy && (await leaveWaitlist(String(formData.get("token") ?? "")));
	redirect(`/waitlist?status=${isDeleted ? "deleted" : "error"}`);
}
