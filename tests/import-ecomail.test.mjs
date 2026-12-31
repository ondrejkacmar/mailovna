import assert from "node:assert/strict";
import { test } from "node:test";
import { findUnknownStatuses, normalizeImportRow, planColumns, readColumnPlan } from "../lib/csv-import.js";
import { readImportFile } from "../lib/import-file.js";

// The columns and the quoting of Ecomail's own export. People are made up.
const HEADER =
	'email;name;surname;gender;vokativ;"vokativ surname";nameday;birthday;company;city;street;zip;country;phone;rating;tags;status;source;subscribed_at;unsubscribed_at;doi_date;inserted_at';
const line = (email, { status = 1, tags = "[]", name = "Ivana", birthday = "", unsubscribedAt = "", rating = 3 } = {}) =>
	`${email};${name};Nováková;female;Ivano;Nováková;04-04;${birthday};;Brno;;;CZ;;${rating};${tags};${status};app_import;"2026-07-20 10:57:44";${unsubscribedAt};;"2025-06-01 18:15:11"`;

async function read(...lines) {
	const { rows, headers } = await readImportFile("export_SUBSCRIBED.csv", new TextEncoder().encode([HEADER, ...lines].join("\n")));
	const plan = planColumns(headers, [], rows);
	const { columns, profile } = readColumnPlan(plan);
	return {
		targets: Object.fromEntries(plan.map(({ column, target }) => [column, target])),
		contacts: rows.map((row) => normalizeImportRow(row, columns, { profile })),
		unknown: findUnknownStatuses(rows, columns).count,
	};
}

test("Ecomail's status numbers say who gets emails", async () => {
	const { contacts, unknown } = await read(...[1, 2, 3, 4, 5, 6].map((status) => line(`a${status}@example.com`, { status })));
	assert.deepEqual(contacts.map(({ status }) => status), ["active", "unsubscribed", "dormant", "bounced", "complained", "dormant"]);
	assert.equal(unknown, 0);
	const other = await read(line("a@example.com", { status: 9 }));
	assert.deepEqual([other.contacts[0].status, other.unknown], ["dormant", 1]);
});

test("Ecomail's tags are a JSON list, empty for most", async () => {
	const { contacts } = await read(line("a@example.com"), line("b@example.com", { tags: '"[""VIP"",""Brno, st\\u0159ed""]"' }), line("c@example.com", { tags: "" }));
	assert.deepEqual(contacts.map(({ tags }) => tags), [undefined, ["vip", "brno střed"], undefined]);
});

test("Ecomail's columns get Czech names, and what it fills in by itself is left out", async () => {
	const { targets, contacts } = await read(line("a@example.com", { name: "Anna Marie", birthday: "1990-02-03" }));
	const used = Object.fromEntries(Object.entries(targets).filter(([, target]) => target !== "skip"));
	assert.deepEqual(used, {
		email: "email",
		"Křestní jméno": "first_name",
		Příjmení: "new:text",
		Oslovení: "new:text",
		Narozeniny: "new:date",
		Město: "new:text",
		tags: "tags",
		status: "status",
		subscribed_at: "subscribedAt",
		unsubscribed_at: "unsubscribedAt",
	});
	assert.equal(contacts[0].firstName, "Anna Marie");
	assert.equal(contacts[0].fields.osloveni, "Ivano");
	assert.equal(contacts[0].subscribedAt, "2026-07-20T10:57:44.000Z");
});

test("an empty date in Ecomail's file doesn't say someone left", async () => {
	const { contacts } = await read(line("a@example.com", { unsubscribedAt: '"0000-00-00 00:00:00"' }), line("b@example.com", { unsubscribedAt: '"2026-08-01 10:00:00"' }));
	assert.deepEqual(contacts.map(({ status }) => status), ["active", "unsubscribed"]);
});

test("a column named like Ecomail's in another file is still the writer's own", () => {
	const [, rating] = planColumns(["email", "rating"], [], [{ email: "a@example.com", rating: "5" }]);
	assert.equal(rating.target, "new:number");
});

test("a custom field named like a property of every object stays a column", async () => {
	const { headers } = await readImportFile("export.csv", new TextEncoder().encode(`${HEADER};constructor\n${line("a@example.com")};x`));
	assert.equal(headers.at(-1), "constructor");
});
