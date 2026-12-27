import "server-only";
import crypto from "node:crypto";
import { getAppSecret, getAppUrl } from "@/lib/config";
import { connectDb } from "@/lib/db";
import { canSendPlatformEmail, sendPlatformEmail } from "@/lib/platform-email";
import { isObjectIdString } from "@/lib/validation";
import WaitlistSignup from "@/models/WaitlistSignup";

// Kept with each signup as proof of what they agreed to. Changing the form's wording takes a new version here.
export const CONSENT = "2026-12: zpráva o otevření registrace do Mailovny a občas novinka z příprav, odhlášení kdykoli";

const RESEND_AFTER_MS = 10 * 60_000;
const MAX_SENT = 3;

function sign(id) {
	const key = Buffer.from(crypto.hkdfSync("sha256", getAppSecret(), "", "mailovna-waitlist-v1", 32));
	return crypto.createHmac("sha256", key).update(id).digest("base64url");
}

export function createWaitlistToken(id) {
	return `${id}.${sign(String(id))}`;
}

export function readWaitlistToken(token) {
	if (typeof token !== "string" || token.length > 100) return null;
	const [id, signature = ""] = token.split(".");
	if (!isObjectIdString(id)) return null;
	const expected = Buffer.from(sign(id));
	const provided = Buffer.from(signature);
	return expected.length === provided.length && crypto.timingSafeEqual(expected, provided) ? id : null;
}

// Puts the address on the list and returns the signup when its email should go out, else null: it got one a moment ago, or
// enough of them.
export async function joinWaitlist(email, now = new Date()) {
	await connectDb();
	await WaitlistSignup.updateOne({ email }, { $setOnInsert: { email, consent: CONSENT } }, { upsert: true });
	return WaitlistSignup.findOneAndUpdate(
		{
			email,
			sentCount: { $lt: MAX_SENT },
			$or: [{ lastSentAt: null }, { lastSentAt: { $lt: new Date(now.getTime() - RESEND_AFTER_MS) } }],
		},
		{ $set: { lastSentAt: now }, $inc: { sentCount: 1 } },
		{ returnDocument: "after" }
	).lean();
}

// Says they're on the list. Anyone can type someone's address, so its link takes it off.
export async function sendWaitlistWelcome({ _id, email }) {
	const url = `${getAppUrl()}/waitlist?token=${createWaitlistToken(_id)}`;
	if (!canSendPlatformEmail() && process.env.NODE_ENV === "development") {
		console.info(`[waitlist] Link to leave: ${url}`);
		return;
	}
	await sendPlatformEmail({
		to: email,
		subject: "Jste na seznamu zájemců o Mailovnu",
		text: `Dobrý den,\n\nděkujeme za zájem o Mailovnu. Napíšeme vám, až otevřeme registraci. Nic dalšího dělat nemusíte.\n\nNechcete o nás slyšet, nebo vás zapsal někdo jiný? Tady svůj e-mail ze seznamu smažete:\n${url}`,
		html: `<div lang="cs" style="max-width:440px;margin:0 auto;padding:32px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;line-height:1.6;color:#18181b"><p style="margin:0 0 16px">Dobrý den,</p><p style="margin:0 0 24px">děkujeme za zájem o Mailovnu. Napíšeme vám, až otevřeme registraci. Nic dalšího dělat nemusíte.</p><p style="margin:0;font-size:13px;color:#71717a">Nechcete o nás slyšet, nebo vás zapsal někdo jiný? <a href="${url}" style="color:#71717a">Smazat e-mail ze seznamu</a></p></div>`,
	});
}

export async function findWaitlistSignup(token) {
	const id = readWaitlistToken(token);
	if (!id) return null;
	await connectDb();
	return WaitlistSignup.findById(id).select({ _id: 1 }).lean();
}

export async function leaveWaitlist(token) {
	const id = readWaitlistToken(token);
	if (!id) return false;
	await connectDb();
	await WaitlistSignup.deleteOne({ _id: id });
	return true;
}

// A quote first keeps a spreadsheet from reading an address as a formula, as in lib/contacts-csv.js.
const toCell = (value) => (/^[=+\-@]/.test(value) ? `"'${value.replaceAll('"', '""')}"` : `"${value.replaceAll('"', '""')}"`);

export async function getWaitlistCsv() {
	await connectDb();
	const signups = await WaitlistSignup.find().sort({ createdAt: 1 }).lean();
	return ["email,subscribed_at", ...signups.map(({ email, createdAt }) => `${toCell(email)},${createdAt.toISOString()}`)].join("\n") + "\n";
}
