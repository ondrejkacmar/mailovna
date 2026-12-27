"use server";

import { headers } from "next/headers";
import { isFromPage } from "@/lib/link-pages";
import { sendWithdrawal } from "@/lib/marketing/withdrawal";
import { getClientIp, isRateLimited } from "@/lib/rate-limit";
import { normalizeEmail } from "@/lib/validation";

const PER_IP = { name: "withdrawal-ip", limit: 5, window: "10 m" };
const PER_EMAIL = { name: "withdrawal-email", limit: 3, window: "1 d" };
const FAILED = "Odeslání se nepovedlo. Zkuste to znovu, nebo nám odstoupení pošlete e-mailem.";

// The confirmation repeats what was typed to an address nobody checked, so it never carries a link.
const LINK = /:\/\/|www\.|\b[a-z\d-]+\.[a-z]{2,}\b/i;

const readLine = (value, max) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export async function withdrawAction(_state, formData) {
	if (formData.get("website")) return { error: FAILED };
	const name = readLine(formData.get("name"), 120);
	const contract = readLine(formData.get("contract"), 300);
	const email = normalizeEmail(formData.get("email"));
	const values = { name, contract, email: readLine(formData.get("email"), 254) };
	if (!name) return { error: "Vyplňte jméno.", values };
	if (!email) return { error: "Zadejte platný e-mail, pošleme na něj potvrzení.", values };
	if (!contract) return { error: "Uveďte, od které smlouvy odstupujete. Stačí datum objednávky.", values };

	if (LINK.test(`${name} ${contract}`)) return { error: "Jméno a smlouvu napište bez odkazů a adres.", values };

	const requestHeaders = await headers();
	if (!isFromPage(requestHeaders)) return { error: FAILED, values };
	const isBusy = (await isRateLimited({ ...PER_IP, key: getClientIp(requestHeaders) })) || (await isRateLimited({ ...PER_EMAIL, key: email }));
	if (isBusy) return { error: "Přišlo moc pokusů za sebou. Pošlete nám odstoupení e-mailem, platí stejně.", values };
	try {
		return { ok: true, email, sentAt: await sendWithdrawal({ name, email, contract }) };
	} catch (error) {
		console.error("[withdrawal] Couldn't send one:", error.message);
		return { error: FAILED, values };
	}
}
