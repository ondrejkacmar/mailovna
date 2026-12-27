import "server-only";
import { getAdminEmails } from "@/lib/config";
import { getOperator } from "@/lib/marketing/operator";
import { sendPlatformEmail } from "@/lib/platform-email";
import { escapeHtml } from "@/lib/render-email";

const formatMoment = (date) => date.toLocaleString("cs-CZ", { dateStyle: "long", timeStyle: "medium", timeZone: "Europe/Prague" });

function write({ intro, rows, outro }) {
	return {
		text: [intro, rows.map(([label, value]) => `${label}: ${value}`).join("\n"), outro].join("\n\n"),
		html: `<div lang="cs" style="max-width:560px;margin:0 auto;padding:32px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;line-height:1.6;color:#18181b"><p style="margin:0 0 16px">${escapeHtml(intro)}</p>${rows
			.map(([label, value]) => `<p style="margin:0 0 8px"><span style="color:#71717a">${label}:</span> ${escapeHtml(value)}</p>`)
			.join("")}<p style="margin:16px 0 0">${escapeHtml(outro)}</p></div>`,
	};
}

// The operator gets it first: without that it hasn't arrived, and the form says so. Then the confirmation the law asks
// for: what the consumer declared, with the day and the time it was sent. Answers that time.
export async function sendWithdrawal({ name, email, contract }, now = new Date()) {
	const sentAt = formatMoment(now);
	const rows = [
		["Prohlášení", "Odstupuji od smlouvy o tarifu Mailovny."],
		["Jméno", name],
		["Smlouva", contract],
		["E-mail pro potvrzení", email],
		["Odesláno", sentAt],
	];
	const to = getAdminEmails();
	if (to.length === 0) throw new Error("there's no admin to tell");
	await sendPlatformEmail({
		to,
		subject: "Odstoupení od smlouvy",
		replyTo: email,
		...write({ intro: "Přes web přišlo odstoupení od smlouvy.", rows, outro: "Ověřte účet a datum objednávky, zrušte tarif a vraťte peníze ve Stripe do 14 dnů." }),
	});
	await sendPlatformEmail({
		to: email,
		subject: "Potvrzení o přijetí odstoupení od smlouvy",
		...write({
			intro: "Potvrzujeme, že jsme přijali vaše odstoupení od smlouvy.",
			rows,
			outro: `Pokud jste odstoupili ve lhůtě, vrátíme vám peníze do 14 dnů stejným způsobem, jakým jste zaplatili.${getOperator().email ? ` S dotazy pište na ${getOperator().email}.` : ""}`,
		}),
	});
	return sentAt;
}
