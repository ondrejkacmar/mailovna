import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeImportRow, planColumns, readColumnPlan } from "../lib/csv-import.js";
import { readImportFile } from "../lib/import-file.js";

// Emailkampane.cz's exports, with the names, headers and values it writes. People are made up.
const DIRECTORY = 'E-mail;Rating;Jméno;"Jméno 5. pád";Příjmení;"Příjmení 5. pád";Pohlaví;Aktivní';
const BOUNCED = 'E-mail;Rating;Jméno;"Jméno 5. pád";Příjmení;"Příjmení 5. pád";Pohlaví;"Důvod deaktivace"';

async function read(name, ...lines) {
	const file = await readImportFile(name, new TextEncoder().encode(`${lines.join("\n")}\n`));
	const plan = planColumns(file.headers, [], file.rows);
	const { columns, profile } = readColumnPlan(plan);
	return {
		...file,
		targets: Object.fromEntries(plan.filter(({ target }) => target !== "skip").map(({ column, target }) => [column, target])),
		contacts: file.rows.map((row) => normalizeImportRow(row, columns, { profile })),
	};
}
const statusesOf = ({ contacts }) => contacts.map(({ status }) => status);

test("Emailkampane.cz's active contacts come in as active, and whoever left any group stays out", async () => {
	const file = await read(
		"Emailkampane-Adresar-vsech-kontaktu-2026-12-31.csv",
		`${DIRECTORY};Město`,
		"jana@example.com;5;Jana;Jano;Nováková;Nováková;žena;1;Brno",
		"petr@example.com;1;Petr;Petře;Svoboda;Svobodo;muž;0;",
		"eva@example.com;2;Eva;Evo;Malá;Malá;žena;2;"
	);
	assert.deepEqual(statusesOf(file), ["active", "unsubscribed", "unsubscribed"]);
	assert.deepEqual(file.targets, {
		"E-mail": "email",
		"Křestní jméno": "first_name",
		Oslovení: "new:text",
		Příjmení: "new:text",
		Město: "new:text",
		Aktivní: "subscribedToEmails",
		Stav: "status",
	});
	assert.equal(file.contacts[0].firstName, "Jana");
	assert.equal(file.contacts[0].fields.osloveni, "Jano");
});

test("an Aktivní it never writes waits as dormant instead of getting emails", async () => {
	const file = await read("kontakty.csv", DIRECTORY, "a@example.com;;;;;;;", "b@example.com;;;;;;;constructor");
	assert.deepEqual(statusesOf(file), ["dormant", "dormant"]);
});

test("everyone in the file of undeliverable contacts is bounced, whatever its name", async () => {
	const file = await read("kontakty.csv", BOUNCED, "a@example.com;1;;;;;;1", "b@example.com;1;;;;;;");
	assert.deepEqual(statusesOf(file), ["bounced", "bounced"]);
	assert.equal(file.targets["Důvod deaktivace"], undefined);
});

test("the file of unsubscribed contacts, which has only addresses, is known by its name", async () => {
	for (const name of ["Emailkampane-Odhlasene-Kontakty-2026-12-31.csv", "Emailkampane-Odhlasene-Kontakty-2026-12-31 (1).csv"]) {
		assert.deepEqual(statusesOf(await read(name, "E-mail", "a@example.com", "b@example.com")), ["unsubscribed", "unsubscribed"]);
	}
	assert.deepEqual(statusesOf(await read("adresy.csv", "E-mail", "a@example.com")), ["active"]);
});

test("a file with only some of its columns is read as before", async () => {
	const { targets } = await read("kontakty.csv", "E-mail;Rating", "a@example.com;5");
	assert.equal(targets.Rating, "new:number");
});
