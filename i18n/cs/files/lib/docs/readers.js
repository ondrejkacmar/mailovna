import texts from "@/i18n/cs/docs.json" with { type: "json" };

// A text with a value in it, like "Name it Mailovna and enter {0}.", is found by its pattern.
const patterns = Object.entries(texts.docs)
	.filter(([english]) => /\{\d\}/.test(english))
	.map(([english, czech]) => [new RegExp(`^${english.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{\d\}/g, "(.+?)")}$`), czech]);

function toCzech(text) {
	if (Object.hasOwn(texts.docs, text)) return texts.docs[text];
	for (const [pattern, czech] of patterns) {
		const match = text.match(pattern);
		if (match) return czech.replace(/\{(\d)\}/g, (_, index) => match[Number(index) + 1]);
	}
	return text;
}

export function forReaders(value) {
	if (typeof value === "string") return toCzech(value);
	if (Array.isArray(value)) return value.map(forReaders);
	if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, forReaders(item)]));
	return value;
}
