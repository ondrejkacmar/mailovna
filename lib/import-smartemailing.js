// SmartEmailing's export of contacts (Kontakty a seznamy, Exporty), for lib/import-file.js. The writer picks its columns,
// so any of these may be missing. Hardbounced and Zablokován are 1 or 0, Softbounced counts (its API v3 docs). Status,
// who unsubscribed from a list, is only offered when the export is of chosen lists.

// Under the names its files use, and the ones its export page shows.
const MARKS = [
	"Softbounced",
	"Počet vrácení",
	"Hardbounced",
	"Vrácený",
	"Zablokován",
	"Typ potvrzení",
	"Oslovení dle křestního jména",
	"Naposledy poslán e-mail",
	"Neotevřených e-mailů",
	"ID seznamu",
	"ID seznamu kontaktů",
];
const BOUNCED = ["Hardbounced", "Vrácený"];
// Blocked for every list: they unsubscribed from them all, reported spam, or the writer put them there.
const BLOCKED = ["Zablokován"];

// What SmartEmailing fills in or counts by itself. Names the writer's own columns could have too, so only in its file.
const OWN_COLUMNS = new Set([
	...MARKS,
	"Oslovení dle příjmení",
	"Oslovení dle pohlaví",
	"Pozdrav dle pohlaví",
	"Vytvořen",
	"Naposledy upraven",
	"Upraven",
	"Potvrzený",
	"Potvrzený v",
	"Doména",
	"Jazyk",
	"Pohlaví",
	"Svátek",
	"Poznámky",
	"Affiliate ID",
	"Preferovaný čas doručení",
	"ID kontaktu",
]);

export function isSmartemailing(headers) {
	return headers.includes("E-mail") && MARKS.some((column) => headers.includes(column));
}

export function isSmartemailingOwnColumn(column, headers) {
	return OWN_COLUMNS.has(column.trim()) && isSmartemailing(headers);
}

const isOn = (row, columns) => columns.some((column) => Number(row[column]) > 0);

// hasStatus: whether the file says who unsubscribed from a list. Without it, only the ones blocked for all are known.
export function readSmartemailing({ rows, headers }) {
	const statusColumn = ["Status", "Stav"].find((column) => headers.includes(column));
	const signupColumn = ["Přidán do seznamu", "Přidán", "Vytvořen"].find((column) => headers.includes(column));
	const names = new Map([
		["Jméno", "Křestní jméno"],
		["Oslovení dle křestního jména", "Oslovení"],
		[signupColumn, "Datum přihlášení"],
	]);
	const nameOf = (column) => (names.has(column) && !headers.includes(names.get(column)) ? names.get(column) : column);
	const target = statusColumn ?? "Stav";
	const readStatus = (row) => {
		if (isOn(row, BOUNCED)) return "nedoručitelný";
		if (isOn(row, BLOCKED)) return "odhlášený";
		return statusColumn ? row[statusColumn] : "přihlášený";
	};
	return {
		hasStatus: rows.some((row) => String(row[statusColumn] ?? "").trim()),
		headers: [...new Set([...headers.map(nameOf), target])],
		rows: rows.map((row) => ({
			...Object.fromEntries(Object.entries(row).map(([column, value]) => [nameOf(column), value])),
			[target]: readStatus(row),
		})),
	};
}
