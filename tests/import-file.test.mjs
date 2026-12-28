import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { strToU8, zipSync } from "fflate";
import { normalizeImportRow, planColumns, readColumnPlan } from "../lib/csv-import.js";
import { IMPORT_ACCEPT, readImportFile } from "../lib/import-file.js";
import { acceptsFile } from "../lib/use-file-drop.js";

// Mailchimp's columns (tests/import-presets.test.mjs), its files named as in its ZIP. Addresses are made up.
const COMMON = "Email Address,First Name,Last Name,Company,OPTIN_TIME,CONFIRM_TIME";
const TAIL = "LEID,EUID,NOTES,TAGS";
const row = (email, extra = "") => `${email},Max,Novák,Bistro,2023-04-21 11:16:57,2023-04-21 11:16:57,${extra}1,a1,,"""VIP"""`;
const subscribed = (...emails) => [`${COMMON},${TAIL}`, ...emails.map((email) => row(email))].join("\n");
const unsubscribed = (...emails) => [`${COMMON},UNSUB_TIME,${TAIL}`, ...emails.map((email) => row(email, "2024-01-02 10:00:00,"))].join("\n");
const cleaned = (...emails) => [`${COMMON},CLEAN_TIME,${TAIL}`, ...emails.map((email) => row(email, "2024-01-02 10:00:00,"))].join("\n");
const zip = (files) => zipSync(Object.fromEntries(Object.entries(files).map(([name, text]) => [name, strToU8(text)])));

function contactsOf({ rows, headers }) {
	const { columns, profile } = readColumnPlan(planColumns(headers, [], rows));
	return rows.map((item) => normalizeImportRow(item, columns, { profile }));
}
const statusesOf = (read) => Object.fromEntries(contactsOf(read).map(({ email, status }) => [email, status]));

describe("the import's file", () => {
	test("Mailchimp's ZIP comes in at once, each kind with its status, without who never subscribed", async () => {
		const read = await readImportFile(
			"audience_export.zip",
			zip({
				"subscribed_email_audience_export_1a2b.csv": subscribed("ada@example.com", "twice@example.com"),
				"unsubscribed_email_audience_export_1a2b.csv": unsubscribed("ben@example.com", "twice@example.com"),
				"cleaned_email_audience_export_1a2b.csv": cleaned("cy@example.com"),
				"nonsubscribed_email_audience_export_1a2b.csv": subscribed("shop1@example.com", "shop2@example.com"),
				"sms/sms_contacts.csv": "Source,SMS Phone Number\nform,1",
				"__MACOSX/._subscribed_email_audience_export_1a2b.csv": "x",
			})
		);
		assert.equal(read.neverSubscribed, 2);
		assert.deepEqual(statusesOf({ ...read, rows: read.rows.toReversed() }), {
			"ada@example.com": "active",
			"ben@example.com": "unsubscribed",
			"cy@example.com": "bounced",
			"twice@example.com": "unsubscribed",
		});
		assert.equal(contactsOf(read).find(({ email }) => email === "twice@example.com").status, "unsubscribed", "the first row counts");
		const ada = contactsOf(read).find(({ email }) => email === "ada@example.com");
		assert.equal(ada.firstName, "Max");
		assert.deepEqual(ada.tags, ["vip"]);
		assert.equal(ada.subscribedAt, "2023-04-21T11:16:57.000Z");
	});

	test("a file of Mailchimp's whose name doesn't say its kind waits as dormant in a ZIP", async () => {
		const read = await readImportFile("a.zip", zip({ "export.csv": subscribed("ada@example.com") }));
		assert.deepEqual(statusesOf(read), { "ada@example.com": "dormant" });
	});

	test("Mailchimp's files one by one: who never subscribed or was archived gets no emails", async () => {
		const read = (name) => readImportFile(name, strToU8(subscribed("ada@example.com")));
		assert.deepEqual(statusesOf(await read("subscribed_members_export_1.csv")), { "ada@example.com": "active" });
		assert.deepEqual(statusesOf(await read("nonsubscribed_members_export_1.csv")), { "ada@example.com": "dormant" });
		assert.deepEqual(statusesOf(await read("archived_members_export_1.csv")), { "ada@example.com": "dormant" });
	});

	test("another platform's CSV reads as before, whatever its name", async () => {
		const text = "email,status\nada@example.com,active\nben@example.com,unsubscribed";
		const expected = { "ada@example.com": "active", "ben@example.com": "unsubscribed" };
		assert.deepEqual(statusesOf(await readImportFile("nonsubscribed.csv", strToU8(text))), expected);
		assert.deepEqual(statusesOf(await readImportFile("list.zip", zip({ "list.csv": text, "posts.csv": "title\nHi" }))), expected);
	});

	test("says what's wrong with a file it can't use", async () => {
		assert.deepEqual(await readImportFile("a.csv", strToU8("email\n")), { problem: "empty" });
		assert.deepEqual(await readImportFile("a.zip", zip({ "photo.png": "x" })), { problem: "no-csv" });
		assert.deepEqual(await readImportFile("a.zip", zip({ "a.csv": "email\na@example.com", "b.csv": "email\nb@example.com" })), { problem: "several" });
		assert.deepEqual(await readImportFile("a.zip", zip({ "nonsubscribed_1.csv": subscribed("a@example.com") })), { problem: "empty" });
		await assert.rejects(readImportFile("a.zip", new Uint8Array([0x50, 0x4b, 3, 4, 1, 2, 3])));
	});

	test("the drop zone takes a ZIP, not a picture", () => {
		assert.ok(acceptsFile({ name: "a.zip", type: "application/x-zip-compressed" }, IMPORT_ACCEPT));
		assert.ok(acceptsFile({ name: "a.csv", type: "" }, IMPORT_ACCEPT));
		assert.ok(!acceptsFile({ name: "a.png", type: "image/png" }, IMPORT_ACCEPT));
	});
});
