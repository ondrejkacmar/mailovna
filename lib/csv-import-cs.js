// What Czech files call their columns, statuses, dates and numbers, for lib/csv-import.js. Names are as its normalizeKey
// leaves them: lowercase, without accents, spaces or punctuation.

export const CZECH_COLUMNS = {
	email: ["mail", "emailovaadresa", "mailovaadresa", "emailadresa", "adresaemail", "elektronickaadresa", "emailkontaktu", "emailodberatele", "emailzakaznika", "kontaktniemail"],
	status: ["stav", "stavodberu", "stavodberatele", "stavkontaktu", "stavprihlaseni", "stavemailu", "statusodberu", "statuskontaktu"],
	subscribedAt: ["datumprihlaseni", "datumprihlasenikodberu", "prihlasenod", "prihlasenodkdy", "odebiraod", "datumregistrace", "datumvytvoreni", "vytvoreno", "datumpridani", "pridano", "datumzapisu"],
	unsubscribedAt: ["datumodhlaseni", "datumodhlasenizodberu", "odhlasenod", "odhlasendne", "casodhlaseni"],
	cleanedAt: ["datumnedoruceni", "nedorucitelnyod", "nedorucitelneod"],
	// Yes or no, whether they get emails.
	subscribedToEmails: ["odebira", "odebiranewsletter", "odebiranovinky", "odebiraemaily", "odber", "odbernewsletteru", "odbernovinek", "prihlasen", "prihlasenkodberu", "aktivni", "souhlas", "souhlasszasilanim", "souhlassezasilanim"],
	emailDisabled: ["odhlasen", "odhlaseno", "odhlasenzodberu"],
	emailsReceived: ["pocetodeslanychemailu", "pocetdorucenychemailu", "odeslanychemailu", "dorucenychemailu"],
	openRate: ["miraotevreni", "openratevprocentech"],
	clickRate: ["miraprokliku", "mirakliknuti"],
	lastOpenAt: ["posledniotevreni", "naposledyotevrel", "datumposlednihootevreni"],
	lastClickAt: ["posledniproklik", "naposledyklikl", "poslednikliknuti", "datumposlednihoprokliku", "datumposlednihokliknuti"],
	opens: ["pocetotevreni"],
	clicks: ["pocetprokliku", "pocetkliknuti"],
};

// "Jméno" holds a first name in one file and a whole name in the next, so it gives its first word either way.
export const CZECH_PROFILE = {
	firstName: ["krestnijmeno", "krestni"],
	fullName: ["jmeno", "celejmeno", "jmenoaprijmeni", "jmenoprijmeni", "jmenokontaktu", "jmenoodberatele", "jmenozakaznika"],
	tags: ["stitky", "stitek", "tagy", "skupiny", "skupina"],
};

// Přihlášen, přihlášena, přihlášeno, přihlášený, přihlášené, přihlášení.
const inEveryForm = (stems, status) => stems.flatMap((stem) => ["", "a", "o", "y", "e", "i"].map((ending) => [stem + ending, status]));

// Without a prototype, like CZECH_BOOLEANS: a cell that says "constructor" is no word of ours.
export const CZECH_STATUSES = Object.assign(Object.create(null), Object.fromEntries([
	...inEveryForm(["prihlasen", "potvrzen", "registrovan", "aktivn"], "active"),
	...["odebira", "odberatel"].map((word) => [word, "active"]),
	...inEveryForm(["odhlasen", "zrusen", "vyrazen", "odebran", "odstranen", "smazan", "zablokovan", "blokovan", "neprihlasen", "neaktivn"], "unsubscribed"),
	...["neodebira", "nechceodebirat", "bezsouhlasu"].map((word) => [word, "unsubscribed"]),
	...inEveryForm(["nedorucen", "nedorucitelna", "nedoruciteln", "neplatn", "vracen", "neexistujic"], "bounced"),
	...["neexistuje", "chybnaadresa"].map((word) => [word, "bounced"]),
	...["stiznost", "stiznostnaspam", "nahlasilspam", "nahlasenospam", "nahlasenjakospam", "nahlasenojakospam", "oznacenojakospam", "oznaciljakospam"].map((word) => [word, "complained"]),
	...inEveryForm(["nepotvrzen", "neoveren"], "dormant"),
	...["ceka", "cekajici", "cekanapotvrzeni"].map((word) => [word, "dormant"]),
]));

export const CZECH_BOOLEANS = Object.assign(Object.create(null), { ano: true, a: true, ne: false, n: false });

// "24. 12. 2026", "24.12.2026 8:05": browsers read the day as the month, or nothing at all. As ISO 8601, or null for
// anything else and for a day that doesn't exist.
const DATE_PATTERN = /^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})(?:,?\s+(?:v\s+)?(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?)?$/;

export function readCzechDate(value) {
	const match = DATE_PATTERN.exec(String(value ?? "").trim());
	if (!match) return null;
	const [day, month, year, hour = 0, minute = 0, second = 0] = match.slice(1).map((part) => (part === undefined ? undefined : Number(part)));
	const date = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
	const isReal = date.getUTCMonth() === month - 1 && date.getUTCDate() === day && hour < 24 && minute < 60 && second < 60;
	return isReal ? date.toISOString() : null;
}

// "12,5" and "1 234,50" with a decimal point. English groups digits by three, so "1,234" stays as it is.
export function readCzechNumber(value) {
	const text = String(value ?? "").trim();
	return /^-?\d[\d\s]*,\d{1,2}$/.test(text) ? text.replace(/\s/g, "").replace(",", ".") : value;
}

// A CSV's text. Excel on a Czech computer saves it in Windows-1250 unless told otherwise, and as "Unicode text" in
// UTF-16. It can also start with a line that only says what separates the columns.
export function decodeCsv(bytes) {
	return readText(new Uint8Array(bytes)).replace(/^sep=.\r?\n/i, "");
}

function readText(bytes) {
	if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
	if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes);
	try {
		return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
	} catch {
		return new TextDecoder("windows-1250").decode(bytes);
	}
}
