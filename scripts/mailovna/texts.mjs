// The interface's English texts without a Czech one: node scripts/mailovna/texts.mjs [path…] [--json]
// Run it after merging upstream, then add what's missing to i18n/cs. --stale lists translations no file uses anymore.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import texts from "../../i18n/texts.cjs";
import translator from "../../i18n/translate.cjs";

const args = process.argv.slice(2);
const paths = args.filter((arg) => !arg.startsWith("--"));
const roots = paths.length ? paths : ["app", "components", "lib"];
const walk = (path) => (statSync(path).isDirectory() ? readdirSync(path).flatMap((name) => walk(join(path, name))) : /\.jsx?$/.test(path) ? [path] : []);

// Copy has a word, and a string alone also starts like a sentence or has a space: "submit" is likely code.
function isCopy(text, kind) {
	if (!/\p{L}{2}/u.test(text.replace(/\{\d+\}|<\/?\d+\/?>/g, ""))) return false;
	if (kind === "compare") return false;
	if (kind === "element") return true;
	if (kind === "html" && /[{}=";]|^[a-z.:]/.test(text)) return false;
	if (/^[.#/@-]|^\s{2}|\n|[<>]|https?:|[a-z]-\[|^[a-z]+(-[a-z0-9]+)+( |$)|^[A-Z_0-9]+$|\w\/\w|::|=/.test(text.replace(/<\/?\d+\/?>/g, ""))) return false;
	return kind === "template" ? /[A-Za-z]{2,} |[ }][a-z]{3,}/.test(text) : /^ ?[A-Z][a-z']+([ .,:!?…-]|$)|^[A-Z]{2,} [a-z]+|^A [a-z]+|^[a-z']+ [a-z']+ [a-z']+|^,? [a-z']+ [a-z']+|^[a-z]+ [A-Z]?[a-z]+, /.test(text);
}

const all = texts.loadTexts();
const missing = {};
const used = new Set();
// The marketing site is written in Czech.
const isCzech = (file) => /marketing|\(site\)\/(uvod|waitlist|srovnani|obchodni-podminky|ochrana-osobnich-udaju|dpa)\//.test(file);
for (const file of roots.flatMap(walk).filter((file) => !isCzech(file))) {
	const find = texts.getFinder(all, file);
	translator.translate(readFileSync(file, "utf8"), (text, kind) => {
		const translation = find(text);
		if (translation !== undefined) used.add(`${Object.hasOwn(all[file] ?? {}, text) ? file : "*"}\n${text}`);
		else if (isCopy(text, kind)) (missing[file] ??= {})[text] = "";
		return translation;
	});
}

if (args.includes("--stale")) {
	// "docs" is looked up as the docs render (lib/docs/readers.js), and tests/docs-czech.test.mjs checks it.
	for (const [file, entries] of Object.entries(all).filter(([file]) => file !== "docs")) for (const text of Object.keys(entries)) if (!used.has(`${file}\n${text}`)) console.log(`${file}: ${text}`);
} else if (args.includes("--json")) {
	console.log(JSON.stringify(missing, null, "\t"));
} else {
	for (const [file, entries] of Object.entries(missing)) console.log(`${String(Object.keys(entries).length).padStart(4)}  ${file}`);
	console.log(`${Object.values(missing).reduce((sum, entries) => sum + Object.keys(entries).length, 0)} texts without a translation`);
}
