import { SUPPORT_EMAIL } from "@/lib/config";
import { FREE_EMAILS, areFreeEmailsOn } from "@/lib/free-emails";
import { PRICES, formatNumber } from "@/lib/marketing/prices";

// The landing page's questions, each with its answer.
export const QUESTIONS = [
	[
		"Můžu si Mailovnu vyzkoušet?",
		areFreeEmailsOn()
			? `Ano. Newsletter napíšete a nastavíte jeho vzhled bez placení a k tomu máte jednorázově ${FREE_EMAILS.emails} e-mailů zdarma. Kartu k tomu nepotřebujete.`
			: "Ano. Newsletter napíšete a nastavíte jeho vzhled bez placení. Tarif si vyberete, až budete chtít nahrát kontakty a odesílat.",
	],
	["Jsou ceny konečné?", "Ano. Nejsme plátci DPH, takže se k nim nic nepřičítá."],
	["Máte slevu pro spolky a neziskovky?", `Ano. Napište nám na ${SUPPORT_EMAIL}, jak se váš spolek nebo organizace jmenuje a čemu se věnuje. Pošleme vám slevový kód, který zadáte při placení.`],
	["Můžu tarif zrušit?", "Ano, kdykoli na stránce Platby. Poběží do konce zaplaceného období a potom se neprodlouží."],
	["Kdo se počítá jako odběratel?", "Každý, komu chodí vaše e‑maily. Odhlášení lidé a adresy, na které se nedá doručit, se nepočítají."],
	["Kolik e-mailů můžu poslat?", `Podle tarifu ${formatNumber(PRICES[0].emails)} až ${formatNumber(PRICES.at(-1).emails)} měsíčně. V každém tarifu to stačí na jeden newsletter týdně pro všechny odběratele.`],
	["Co když mi e-maily dojdou?", "Lidé se můžou přihlašovat dál. Další e‑mail odejde, až přejdete na vyšší tarif nebo začne nový měsíc."],
	["Můžu si převést kontakty odjinud?", "Ano, ze souboru CSV včetně jmen a štítků. Podmínkou je, že lidé s odběrem souhlasili."],
	["Hodí se pro e-shop?", "Spíš ne. Mailovna je na newslettery a emailing tvůrců, malých podniků a spolků. Opuštěné košíky ani napojení na e‑shop neumí."],
];
