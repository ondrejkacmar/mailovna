import assert from "node:assert/strict";
import { test } from "node:test";
import Papa from "papaparse";
import { findUnknownStatuses, guessFieldType, normalizeDate, normalizeImportRow, normalizeRate, normalizeStatus, planColumns, readColumnPlan } from "../lib/csv-import.js";
import { decodeCsv, readCzechDate, readCzechNumber } from "../lib/csv-import-cs.js";

function readCsv(text) {
	const { data, meta } = Papa.parse(text, { header: true, skipEmptyLines: true });
	const plan = planColumns(meta.fields, [], data);
	const { columns, profile } = readColumnPlan(plan);
	return {
		targets: Object.fromEntries(plan.map(({ column, target }) => [column, target])),
		contacts: data.map((row) => normalizeImportRow(row, columns, { profile })),
		unknown: findUnknownStatuses(data, columns),
	};
}

test("a Czech file's columns, statuses, names, tags and dates are read as they are", () => {
	const { targets, contacts } = readCsv(
		"E-mail;Jméno;Příjmení;Štítky;Stav;Datum přihlášení\njan@example.com;Jan;Novák;vip;Odhlášen;24. 12. 2026\neva@example.com;Ing. Eva Malá;Malá;\"vip, brno\";Přihlášena;1.12.2026 8:05"
	);
	assert.deepEqual(targets, { "E-mail": "email", Jméno: "first_name", Příjmení: "new:text", Štítky: "tags", Stav: "status", "Datum přihlášení": "subscribedAt" });
	assert.deepEqual(contacts[0], { ...contacts[0], email: "jan@example.com", status: "unsubscribed", firstName: "Jan", tags: ["vip"], subscribedAt: "2026-12-24T00:00:00.000Z" });
	assert.deepEqual(contacts[1], { ...contacts[1], status: "active", firstName: "Eva", tags: ["vip", "brno"], subscribedAt: "2026-12-01T08:05:00.000Z" });
});

test("Czech words for a status keep people who left, bounced or complained from being active", () => {
	const words = {
		active: ["Aktivní", "přihlášený", "Potvrzeno", "odebírá"],
		unsubscribed: ["Odhlášen", "odhlášená", "ODHLÁŠENO", "neaktivní", "zrušený", "Zablokován", "neodebírá"],
		bounced: ["Nedoručitelný", "nedoručitelná", "Nedoručeno", "neplatný", "neexistující"],
		complained: ["Stížnost", "nahlášen jako spam", "Označeno jako spam"],
		dormant: ["Nepotvrzený", "čeká na potvrzení", "něco jiného"],
	};
	for (const [status, values] of Object.entries(words)) for (const value of values) assert.equal(normalizeStatus(value), status, value);
});

test("the address and the status are found by what's in them when their column has another name", () => {
	const { targets, contacts } = readCsv("Kontakt;Poznámka k rozesílce\na@example.com;odhlášen\nb@example.com;aktivní");
	assert.deepEqual(targets, { Kontakt: "email", "Poznámka k rozesílce": "status" });
	assert.deepEqual(contacts.map(({ status }) => status), ["unsubscribed", "active"]);
	// A yes or no question isn't a status, and neither is a plan.
	assert.equal(readCsv("mail;VIP\na@example.com;ano\nb@example.com;ne").targets.VIP, "new:text");
	assert.equal(readCsv("mail;Typ\na@example.com;premium").targets.Typ, "new:text");
});

test("yes and no columns, or the day someone left, tell who gets emails", () => {
	const statuses = (text) => readCsv(text).contacts.map(({ status }) => status);
	assert.deepEqual(statuses("mail;Odebírá\na@example.com;ano\nb@example.com;ne\nc@example.com;odhlášen"), ["active", "unsubscribed", "unsubscribed"]);
	assert.deepEqual(statuses("mail;Odhlášen\na@example.com;ne\nb@example.com;ano\nc@example.com;3. 5. 2026\nd@example.com;"), ["active", "unsubscribed", "unsubscribed", "active"]);
	assert.deepEqual(statuses("mail;Datum odhlášení\na@example.com;\nb@example.com;3. 5. 2026"), ["active", "unsubscribed"]);
});

test("statuses the import doesn't know are counted, and their contacts wait as dormant", () => {
	const { contacts, unknown } = readCsv("mail;stav\na@example.com;modrý\nb@example.com;odhlášen\nc@example.com;\nd@example.com;modrý");
	assert.deepEqual(unknown, { count: 2, samples: ["modrý"] });
	assert.deepEqual(contacts.map(({ status }) => status), ["dormant", "unsubscribed", "active", "dormant"]);
	assert.deepEqual(readCsv("mail\na@example.com").unknown, { count: 0, samples: [] });
});

test("a cell named like a property of every object is no answer", () => {
	const { contacts } = readCsv("mail;Odebírá;Odhlášen\na@example.com;constructor;constructor");
	assert.equal(contacts[0].status, "active");
});

test("Czech dates put the day first, and one that doesn't exist is left out", () => {
	assert.equal(normalizeDate("1. 12. 2026"), "2026-12-01T00:00:00.000Z");
	assert.equal(readCzechDate("5.6.2026 v 14:30:10"), "2026-06-05T14:30:10.000Z");
	for (const value of ["31. 2. 2026", "1. 13. 2026", "2026-12-01", "", undefined]) assert.equal(readCzechDate(value), null);
	assert.equal(normalizeDate("31. 2. 2026"), undefined);
	assert.equal(guessFieldType(["24. 12. 2026", "1. 1. 2025"]), "date");
});

test("decimals with a comma", () => {
	assert.equal(readCzechNumber("12,5"), "12.5");
	assert.equal(readCzechNumber("1 234,50"), "1234.50");
	assert.equal(readCzechNumber("1,234"), "1,234");
	assert.equal(normalizeRate("45,5 %"), 0.455);
	assert.equal(normalizeRate("0,45"), 0.45);
	assert.deepEqual(readCsv("mail;Útrata\na@example.com;12,5").contacts[0].fields, { utrata: 12.5 });
});

test("a file from Excel is read in its own encoding", () => {
	const text = "E-mail;Jméno\r\njan@example.com;Šimon Žižka";
	const windows1250 = Uint8Array.from([...text].map((letter) => ({ é: 0xe9, Š: 0x8a, Ž: 0x8e, ž: 0x9e })[letter] ?? letter.charCodeAt(0)));
	assert.equal(decodeCsv(windows1250.buffer), text);
	assert.equal(decodeCsv(new TextEncoder().encode(`\ufeff${text}`).buffer), text);
	assert.equal(decodeCsv(Uint8Array.from(Buffer.from(`\ufeff${text}`, "utf16le")).buffer), text);
	assert.equal(decodeCsv(new TextEncoder().encode(`sep=;\r\n${text}`).buffer), text);
});
