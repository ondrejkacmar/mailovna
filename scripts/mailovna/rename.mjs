// Puts Mailovna's name where MailCheap's shows. Run it after every merge from upstream: it only changes what's new,
// and a second run changes nothing. Comments, identifiers, environment variables, Stripe lookup keys and the
// README keep upstream's names, so merges stay small.
//   node scripts/mailovna/rename.mjs          rename
//   node scripts/mailovna/rename.mjs --check  only list what's left, exit 1 if anything is
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const TARGETS = ["app", "components", "lib", "models", "public", "tests", "instrumentation.js", "proxy.js"];
const EXTENSIONS = new Set([".js", ".jsx", ".mjs"]);
const COMMENT = /^\s*(\/\/|\/?\*|\{\/\*)/;

const RULES = [
	[/MailCheap Cloud/g, "Mailovna"],
	// Not the host mailcheap.ai in capitals, which a test asks for.
	// The terms name the project Mailovna is built on.
	[/MailCheap(?!\.ai)/g, "Mailovna", new Set(["app/(site)/obchodni-podminky/page.js"])],
	[/https:\/\/github\.com\/marclou\/mailcheap/g, "https://github.com/ondrejkacmar/mailovna"],
	// Support, then the sender of the app's own emails. Not where a test runs the app on mailcheap.ai itself.
	[/hello@mailcheap\.ai/g, "info@mailovna.cz", new Set(["tests/sender.test.mjs"])],
	[/hello@r\.mailcheap\.ai/g, "ahoj@r.mailovna.cz", new Set(["tests/sender.test.mjs"])],
	[/mailcheap\.ai\/dpa/g, "mailovna.cz/dpa"],
	[/MAILCHEAP_API_KEY/g, "MAILOVNA_API_KEY"],
	// The MCP server's name in the setup of each assistant.
	[/(mcp_servers\.|mcp add |--scope user |mcpServers: \{ |mcpServers\.)mailcheap\b/g, "$1mailovna"],
	// The record that proves a website domain is a customer's.
	[/_mailcheap\./g, "_mailovna."],
	[/mailcheap-verify=/g, "mailovna-verify="],
	// Messages of the embedded form, the MCP scope and browser storage keys.
	[/mailcheap(:|%3A)(?=[a-z$])/g, "mailovna$1"],
	// The default theme's id, Gmail's sender ID and the MCP server's name.
	[/"mailcheap"(?!: )/g, '"mailovna"', new Set(["lib/name-rules.js", "lib/reserved-slugs.js"])],
	[/:mailcheap([`"])/g, ":mailovna$1"],
	[/\bmailcheap: (?=0\.)/g, "mailovna: "],
];

function* listFiles(path) {
	const full = join(ROOT, path);
	if (extname(path)) return yield full;
	for (const entry of readdirSync(full, { recursive: true, withFileTypes: true })) {
		if (entry.isFile() && EXTENSIONS.has(extname(entry.name))) yield join(entry.parentPath, entry.name);
	}
}

const isCheck = process.argv.includes("--check");
let changed = 0;
for (const file of TARGETS.flatMap((target) => [...listFiles(target)])) {
	const name = relative(ROOT, file);
	const source = readFileSync(file, "utf8");
	const lines = source.split("\n").map((line, index) => {
		if (COMMENT.test(line)) return line;
		const renamed = RULES.reduce((text, [pattern, replacement, except]) => (except?.has(name) ? text : text.replace(pattern, replacement)), line);
		if (renamed !== line) {
			changed++;
			if (isCheck) console.log(`${name}:${index + 1}: ${line.trim().slice(0, 140)}`);
		}
		return renamed;
	});
	const result = lines.join("\n");
	if (!isCheck && result !== source) writeFileSync(file, result);
}
console.log(`${changed} ${changed === 1 ? "line" : "lines"} ${isCheck ? "left to rename" : "renamed"}`);
if (isCheck && changed > 0) process.exitCode = 1;
