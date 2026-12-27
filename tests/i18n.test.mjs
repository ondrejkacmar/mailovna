import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import texts from "../i18n/texts.cjs";
import translator from "../i18n/translate.cjs";

// The Czech texts put in as the app is built (i18n/translate.cjs).
const { translate, readParts } = translator;
const run = (source, entries) => translate(source, (text) => entries[text]);

test("an element's text is translated as a whole, its parts in any order", () => {
	const source = 'const a = <p className="x">\n\tSent to <b title="Hi there">{count} people</b> by{" "}\n\t{name}.\n</p>;';
	const out = run(source, { "Sent to <0>{0} people</0> by {1}.": "{1} posílá <0>{0} lidem</0>.", "Hi there": "Ahoj" });
	assert.equal(out, 'const a = <p className="x">{name}{" posílá "}<b title={"Ahoj"}>{count}{" lidem"}</b>{"."}</p>;');
});

test("templates and strings are translated, inside expressions too", () => {
	assert.equal(run("f(`Up to ${max} rows`)", { "Up to {0} rows": "Nejvýš {0} řádků" }), "f(`Nejvýš ${max} řádků`)");
	assert.equal(run('x ? "Save" : `Save ${b ? "Save" : 1}`', { Save: "Uložit", "Save {0}": "Uložit {0}" }), 'x ? "Uložit" : `Uložit ${b ? "Uložit" : 1}`');
	assert.equal(run("`a ${b}`", { "a {0}": "` ${x} \\ {0}" }), "`\\` \\${x} \\\\ ${b}`");
});

test("counts take the Czech form", () => {
	const out = run("(n) => `${n} row${n === 1 ? \"\" : \"s\"}`", { "{0} row{1}": "{0} {0|řádek|řádky|řádků}" });
	const count = new Function(`return ${out}`)();
	assert.deepEqual([0, 1, 2, 4, 5, 22, 1.5].map(count), ["0 řádků", "1 řádek", "2 řádky", "4 řádky", "5 řádků", "22 řádků", "1.5 řádků"]);
	assert.equal(count("1,204"), "1,204 řádků");
});

test("an option's value stays, its label is translated", () => {
	const source = 'const a = <Item value="days">{n === 1 ? "day" : "days"}</Item>, b = { unit: "days", label: "days" };'.replace("unit:", "value:");
	const out = run(source, { day: "den", days: "dní" });
	assert.equal(out, 'const a = <Item value="days">{n === 1 ? "den" : "dní"}</Item>, b = { value: "days", label: "dní" };');
	assert.equal(run('x = { unit: "days" }', { days: "dní" }), 'x = { unit: "days" }');
	assert.equal(run('x = { unit: "days" }', { "unit: days": "dní" }), 'x = { unit: "dní" }');
});

test("the spaces around a text stay", () => {
	assert.equal(run("<b>{a}<i> except </i>{b}</b>", { except: "kromě" }), '<b>{a}<i>{" kromě "}</i>{b}</b>');
	assert.equal(run("<b>\n\tSave\n</b>", { Save: "Uložit" }), '<b>{"Uložit"}</b>');
});

test("what's code stays as it is", () => {
	const source = 'import a from "Save";\nconst b = { Save: 1, "Save": 2 }; if (c === "Save" || d.includes("Save")) e = <a id="Save" className="Save" />;';
	assert.equal(run(source, { Save: "Uložit" }), source);
});

test("a string compared with a translated one is translated with it, only where the file says so", () => {
	const source = 'const a = label === "Next" ? { path: "email", label: "email" } : b === "Next";';
	assert.equal(run(source, { Next: "Další", email: "e-mail" }), 'const a = label === "Next" ? { path: "email", label: "e-mail" } : b === "Next";');
	assert.equal(run('label === "Next"', { "compare: Next": "Další" }), 'label === "Další"');
});

// Names from AWS and fields in the database: a translated one breaks the app with nothing on screen to show it.
test("the files that talk to AWS keep every string they check", () => {
	const all = texts.loadTexts();
	for (const file of ["lib/sns.js", "lib/sns-webhook.js", "lib/ses.js", "lib/ses-event-mapping.js", "lib/ses-events.js", "lib/email-event-rules.js", "lib/tenant-events.js"]) {
		const source = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
		assert.equal(translate(source, texts.getFinder(all, file)), source, file);
	}
});

test("every Czech text uses only parts its English one has", () => {
	const parts = (text) => [...readParts(text)].flatMap(({ text: plain, forms, ...part }) => (plain === undefined ? [JSON.stringify(part)] : []));
	for (const [file, entries] of Object.entries(texts.loadTexts())) {
		for (const [english, czech] of Object.entries(entries)) {
			assert.ok(czech.trim(), `${file}: ${english}`);
			const known = new Set(parts(english));
			for (const part of parts(czech)) assert.ok(known.has(part), `${file}: ${part} in ${czech}`);
			const tags = (text) => (text.match(/<\/?\d+\/?>/g) ?? []).sort();
			assert.deepEqual(tags(czech), tags(english), `${file}: ${english}`);
		}
	}
});

test("the texts between tags of an HTML template are translated on their own", () => {
	const texts = { "It expires soon.": "Brzy vyprší.", '<html lang="en"': '<html lang="cs"' };
	const source = "const html = `<html lang=\"en\"><p style=\"color:${color}\">It expires soon. ${why}</p></html>`;";
	assert.equal(translate(source, (text) => texts[text]), "const html = `<html lang=\"cs\"><p style=\"color:${color}\">Brzy vyprší. ${why}</p></html>`;");
});

test("the Czech formats have every export of the English ones", async () => {
	const [english, czech] = await Promise.all([import("../lib/format.js"), import("../i18n/cs/files/lib/format.js")]);
	assert.deepEqual(Object.keys(czech).sort(), Object.keys(english).sort());
	assert.deepEqual([1, 3, 5, 0].map((count) => czech.formatCount(count, "contact")), ["1 kontakt", "3 kontakty", "5 kontaktů", "0 kontaktů"]);
	assert.equal(czech.formatRate(1, 8), "12,5 %");
	assert.equal(czech.formatRelative(1, 3 * 3600_000 + 1), "před 3 hodinami");
	assert.equal(czech.formatRelative(1, 86400_001), "před dnem");
});

test("the files with a Czech version haven't changed since it was made", () => {
	const folder = new URL("../i18n/cs/files/", import.meta.url);
	const sources = JSON.parse(readFileSync(new URL("sources.json", folder), "utf8"));
	const files = readdirSync(folder, { recursive: true }).filter((name) => /\.jsx?$/.test(name));
	assert.deepEqual(files.sort(), Object.keys(sources).sort());
	for (const [file, hash] of Object.entries(sources)) {
		const current = createHash("sha256").update(readFileSync(new URL(`../${file}`, import.meta.url))).digest("hex").slice(0, 16);
		assert.equal(current, hash, `${file} changed: bring the change into i18n/cs/files/${file}, then its hash (${current}) into sources.json`);
	}
});

// Upstream rewording either would leave them in English with nothing on screen to show it.
test("the content check's tips are asked for in Czech, with Czech spam phrases", () => {
	const file = "lib/content-review.js";
	const out = translate(readFileSync(new URL(`../${file}`, import.meta.url), "utf8"), texts.getFinder(texts.loadTexts(), file));
	assert.match(out, /friendly sentence in Czech/);
	assert.doesNotMatch(out, /sentence in English/);
	assert.match(out, /jednejte hned/);
});
