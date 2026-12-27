import "server-only";
import { ERROR_CODES, codedError } from "@/lib/account-state";
import { findOwnerEmail } from "@/lib/accounts";
import { hashEmail } from "@/lib/deletion-records";
import { getCanonicalEmail } from "@/lib/email-aliases";
import { canUseFreeEmails } from "@/lib/free-emails";
import { isRateLimited } from "@/lib/rate-limit";
import FreeEmailClaim from "@/models/FreeEmailClaim";

// New accounts that start on their free emails in a day, on the whole server: what a script making accounts can send.
const NEW_CLAIMS = { name: "free-email-claims", limit: 100, window: "1 d", key: "all" };

const USED_MESSAGE = "Your email address already used its free emails on another account. Pick a plan to send.";
const FULL_MESSAGE = "Too many new accounts are trying Mailovna today. Send tomorrow, or pick a plan to send now.";

function refuse(message) {
	return codedError({ code: ERROR_CODES.planLimitEmails, message });
}

// Before an account's send on its free emails: one allowance per inbox, whatever alias it signed up with. An account
// with a plan claims nothing.
export async function claimFreeEmails(account) {
	if (!canUseFreeEmails(account)) return;
	const email = await findOwnerEmail(account._id);
	if (!email) throw refuse(USED_MESSAGE);
	const inboxHash = hashEmail(getCanonicalEmail(email) ?? email);
	const isOwn = (claim) => String(claim.accountId) === String(account._id);
	const claim = await FreeEmailClaim.findOne({ inboxHash }).lean();
	if (claim) {
		if (isOwn(claim)) return;
		throw refuse(USED_MESSAGE);
	}
	if (await isRateLimited(NEW_CLAIMS)) {
		console.warn("[free-emails] the day's new accounts are used up");
		throw refuse(FULL_MESSAGE);
	}
	// The unique index settles two accounts of one inbox sending at once.
	const kept = await FreeEmailClaim.findOneAndUpdate(
		{ inboxHash },
		{ $setOnInsert: { accountId: account._id, claimedAt: new Date() } },
		{ upsert: true, returnDocument: "after" }
	).lean();
	if (!isOwn(kept)) throw refuse(USED_MESSAGE);
}
