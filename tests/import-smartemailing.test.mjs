import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeImportRow, planColumns, readColumnPlan } from "../lib/csv-import.js";
import { readImportFile } from "../lib/import-file.js";

// The columns of SmartEmailing's export of all contacts, as it writes them. People are made up.
const ALL = [
	"Vytvořen", "Naposledy upraven", "Potvrzený", "Potvrzený v ", "Typ potvrzení", "Softbounced", "Hardbounced", "Zablokován", "E-mail", "Doména",
	"Jméno", "Příjmení", "Tituly před jménem", "Tituly za jménem", "Narozeniny", "Svátek", "Jazyk", "Oslovení dle křestního jména",
	"Oslovení dle příjmení", "Pozdrav dle pohlaví", "Pohlaví", "Společnost", "Ulice", "Město", "Země", "PSČ", "Pevná linka", "Mobilní telefon",
	"Affiliate ID", "Poznámky", "Preferovaný čas doručení", "Naposledy otevřel", "Naposledy klikl", "Naposledy poslán e-mail", "Oslovení dle pohlaví",
	"Neotevřených e-mailů",
];
const FILLED = {
	Vytvořen: "2026-12-30 23:03:32",
	"Naposledy upraven": "2026-12-30 23:03:32",
	Softbounced: "0",
	Hardbounced: "0",
	Zablokován: "0",
	Doména: "example.com",
	Jméno: "Jan Karel",
	Příjmení: "Novák",
	Jazyk: "cs_CZ",
	"Oslovení dle křestního jména": "Jane",
	"Oslovení dle příjmení": "Nováku",
	Pohlaví: "M",
	Společnost: "Bistro",
	"Naposledy otevřel": "2026-10-01 08:00:00",
	"Neotevřených e-mailů": "2",
};

async function read(headers, ...people) {
	const quote = (value) => `"${value}"`;
	const lines = [headers, ...people.map((person) => headers.map((header) => ({ ...FILLED, ...person })[header] ?? ""))];
	const file = await readImportFile("export3.csv", new TextEncoder().encode(`\ufeff${lines.map((line) => line.map(quote).join(";")).join("\n")}\n`));
	const plan = planColumns(file.headers, [], file.rows);
	const { columns, profile } = readColumnPlan(plan);
	return {
		...file,
		targets: Object.fromEntries(plan.filter(({ target }) => target !== "skip").map(({ column, target }) => [column, target])),
		contacts: file.rows.map((row) => normalizeImportRow(row, columns, { profile })),
	};
}
const statusesOf = ({ contacts }) => Object.fromEntries(contacts.map(({ email, status }) => [email, status]));

test("SmartEmailing's returned and blocked contacts get no emails, and a soft bounce alone changes nothing", async () => {
	const file = await read(
		ALL,
		{ "E-mail": "ok@example.com" },
		{ "E-mail": "soft@example.com", Softbounced: "2" },
		{ "E-mail": "hard@example.com", Hardbounced: "1" },
		{ "E-mail": "blocked@example.com", Zablokován: "1" },
		{ "E-mail": "both@example.com", Hardbounced: "1", Zablokován: "1" }
	);
	assert.deepEqual(statusesOf(file), {
		"ok@example.com": "active",
		"soft@example.com": "active",
		"hard@example.com": "bounced",
		"blocked@example.com": "unsubscribed",
		"both@example.com": "bounced",
	});
	assert.equal(file.isStatusMissing, true);
});

test("SmartEmailing's columns go where they belong, and what it counts by itself is left out", async () => {
	const { targets, contacts } = await read(ALL, { "E-mail": "ok@example.com" });
	assert.deepEqual(targets, {
		"Datum přihlášení": "subscribedAt",
		"E-mail": "email",
		"Křestní jméno": "first_name",
		Příjmení: "new:text",
		Oslovení: "new:text",
		Společnost: "new:text",
		"Naposledy otevřel": "lastOpenAt",
		"Naposledy klikl": "lastClickAt",
		Stav: "status",
	});
	assert.equal(contacts[0].firstName, "Jan Karel");
	assert.equal(contacts[0].fields.osloveni, "Jane");
	assert.ok(contacts[0].subscribedAt.startsWith("2026-12-30"));
});

// The first columns of its export of a chosen list, with every field picked.
test("a list's export as it writes it: the day they joined the list, and no field for its IDs", async () => {
	const headers = ["Stav", "Přidán do seznamu", "ID seznamu kontaktů", "ID kontaktu", ...ALL.filter((column) => !column.startsWith("Potvrzený"))];
	const file = await read(
		headers,
		{ "E-mail": "in@example.com", Stav: "Confirmed", "Přidán do seznamu": "2025-01-02 10:00:00", "ID seznamu kontaktů": "3", "ID kontaktu": "7" },
		{ "E-mail": "out@example.com", Stav: "Unsubscribed", "ID seznamu kontaktů": "3", "ID kontaktu": "8" },
		{ "E-mail": "hard@example.com", Stav: "Confirmed", Hardbounced: "1" }
	);
	assert.deepEqual(statusesOf(file), { "hard@example.com": "bounced", "out@example.com": "unsubscribed", "in@example.com": "active" });
	assert.equal(file.isStatusMissing, false);
	assert.equal(file.targets["Datum přihlášení"], "subscribedAt");
	assert.ok(file.contacts.find(({ email }) => email === "in@example.com").subscribedAt.startsWith("2025-01-02"));
	assert.deepEqual(Object.keys(file.targets).filter((column) => /ID|Vytvořen/.test(column)), []);
});

test("a list's export says who unsubscribed, and whoever left one of the lists stays out", async () => {
	const headers = ["E-mail", "Jméno", "Hardbounced", "Vytvořen", "Přidán", "ID seznamu", "Status"];
	const file = await read(
		headers,
		{ "E-mail": "in@example.com", Status: "confirmed", Přidán: "2025-01-02 10:00:00" },
		{ "E-mail": "twice@example.com", Status: "confirmed", "ID seznamu": "1" },
		{ "E-mail": "twice@example.com", Status: "unsubscribed", "ID seznamu": "2" },
		{ "E-mail": "removed@example.com", Status: "removed" },
		{ "E-mail": "czech@example.com", Status: "Odhlášený" }
	);
	assert.equal(file.isStatusMissing, false);
	assert.equal(file.contacts.find(({ email }) => email === "twice@example.com").status, "unsubscribed", "the first row counts");
	assert.deepEqual(statusesOf({ contacts: file.contacts.filter(({ email }) => email !== "twice@example.com") }), {
		"removed@example.com": "unsubscribed",
		"czech@example.com": "unsubscribed",
		"in@example.com": "active",
	});
	assert.equal(file.contacts.find(({ email }) => email === "in@example.com").subscribedAt, "2025-01-02T10:00:00.000Z");
});

test("the few fields the help center names are enough, and an empty status says nothing", async () => {
	const headers = ["E-mail", "Křestní jméno", "Status", "Vrácený"];
	const file = await read(headers, { "E-mail": "a@example.com", Vrácený: "1", Status: "confirmed" }, { "E-mail": "b@example.com", Vrácený: "0", Status: "unsubscribed" });
	assert.deepEqual(statusesOf(file), { "a@example.com": "bounced", "b@example.com": "unsubscribed" });
	assert.equal((await read(headers, { "E-mail": "a@example.com" })).isStatusMissing, true);
});

test("a file with none of SmartEmailing's columns is read as before", async () => {
	const { targets, isStatusMissing } = await read(["E-mail", "Pohlaví"], { "E-mail": "a@example.com" });
	assert.deepEqual([targets.Pohlaví, isStatusMissing], ["new:text", false]);
});
