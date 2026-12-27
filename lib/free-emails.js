import { getSharedDomain, isCloud } from "./config.js";

// What a new account sends before it picks a plan, once and for good: this many emails, to a list of this many
// subscribers at most. account.usage.emailsSent counts them, since nothing starts it over until a plan starts its month.
export const FREE_EMAILS = { emails: 100, subscribers: 100 };

// They go out from the shared address, as a domain of one's own takes a plan: without it, there are none to promise.
export function areFreeEmailsOn() {
	return isCloud() && Boolean(getSharedDomain());
}

// An account that never had a plan, paid or from an admin. A plan leaves its period and its subscription behind when it
// ends, so its free emails don't come back.
export function canUseFreeEmails(account) {
	if (!areFreeEmailsOn() || !account || account.deletion?.requestedAt) return false;
	const hadPlan =
		account.subscriptionStatus || account.stripeSubscriptionId || account.pendingPlan?.since || account.comp?.grantedAt || account.usage?.periodEnd;
	return !hadPlan;
}
