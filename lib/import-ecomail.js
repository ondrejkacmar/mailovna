// Ecomail's export of a list (Kontakty, a list, Exportovat seznam), for lib/import-file.js: its status is a number, its
// tags are a JSON list, and its columns have English names whatever the language.

// docs.ecomail.cz documents 1, 2, 4, 5 and 6, and names the statuses in this order, with the soft bounce third: an
// address that didn't take the last emails, so it waits as dormant.
const STATUSES = { 1: "subscribed", 2: "unsubscribed", 3: "dormant", 4: "bounced", 5: "complained", 6: "unconfirmed" };

// name holds the first name alone, vokativ the first name as a greeting has it ("Ivano").
const COLUMN_NAMES = {
	name: "Křestní jméno",
	surname: "Příjmení",
	vokativ: "Oslovení",
	birthday: "Narozeniny",
	company: "Firma",
	city: "Město",
	street: "Ulice",
	zip: "PSČ",
	phone: "Telefon",
};

// What Ecomail fills in by itself for everyone. A name the writer's own columns could have too, so only in its file.
const OWN_COLUMNS = new Set(["gender", "vokativ surname", "nameday", "country", "rating", "doi_date"]);

export function isEcomail(headers) {
	return ["email", "status", "vokativ surname", "inserted_at"].every((column) => headers.includes(column));
}

export function isEcomailOwnColumn(column, headers) {
	return OWN_COLUMNS.has(column) && isEcomail(headers);
}

function readTags(cell) {
	try {
		const tags = JSON.parse(cell);
		return Array.isArray(tags) ? tags.map((tag) => String(tag).replaceAll(",", " ")).join(",") : cell;
	} catch {
		return cell;
	}
}

function readCell(column, value) {
	const text = String(value ?? "").trim();
	if (column === "status") return Object.hasOwn(STATUSES, text) ? STATUSES[text] : value;
	if (column === "tags") return readTags(text);
	// A date it doesn't have, which in unsubscribed_at would say the person left.
	return text.startsWith("0000-00-00") ? "" : value;
}

export function readEcomail({ rows, headers }) {
	const nameOf = (column) => (Object.hasOwn(COLUMN_NAMES, column) && !headers.includes(COLUMN_NAMES[column]) ? COLUMN_NAMES[column] : column);
	return {
		headers: headers.map(nameOf),
		rows: rows.map((row) => Object.fromEntries(Object.entries(row).map(([column, value]) => [nameOf(column), readCell(column, value)]))),
	};
}
