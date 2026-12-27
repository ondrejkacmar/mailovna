// The Czech texts of i18n/cs/*.json, merged by file. "*" holds what reads the same everywhere.
const { readFileSync, readdirSync } = require("node:fs");
const { join } = require("node:path");

const FOLDER = join(__dirname, "cs");
const textFiles = () => readdirSync(FOLDER).filter((name) => name.endsWith(".json")).map((name) => join(FOLDER, name));

function loadTexts() {
	const texts = {};
	for (const path of textFiles()) {
		for (const [file, entries] of Object.entries(JSON.parse(readFileSync(path, "utf8")))) texts[file] = { ...texts[file], ...entries };
	}
	return texts;
}

// lib/languages.js is every language's texts for readers: only its own entries, the languages' names, change there.
function getFinder(texts, file) {
	const own = texts[file] ?? {};
	const shared = file === "lib/languages.js" ? {} : (texts["*"] ?? {});
	return (text) => (Object.hasOwn(own, text) ? own[text] : Object.hasOwn(shared, text) ? shared[text] : undefined);
}

module.exports = { loadTexts, getFinder, textFiles };
