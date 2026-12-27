import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import texts from "../i18n/texts.cjs";
import translator from "../i18n/translate.cjs";
import { ERRORS } from "../lib/actions/errors.js";
import { DOC_PAGES } from "../lib/docs/llms.js";
import { getMcpClients, getMcpConnectors } from "../lib/docs/mcp-clients.js";
import { getEndpointGroups } from "../lib/docs/reference.js";
import { forReaders } from "../i18n/cs/files/lib/docs/readers.js";

const APP_URL = "https://example.com";
const all = texts.loadTexts();
// ChatGPT, Claude and the like, and what reads the same in Czech.
const SAME = new Set(["MCP"]);

const shown = () => {
	const groups = getEndpointGroups(APP_URL);
	return [
		...groups.flatMap(({ group, description, endpoints }) => [group, description, ...endpoints.flatMap(({ title, level }) => [title, level])]),
		...DOC_PAGES.flatMap(({ title, summary, description }) => [title, summary, description]),
		...Object.values(ERRORS).map(({ description }) => description),
		...getMcpConnectors(APP_URL).flatMap(({ steps, note }) => [...steps, note]),
		...getMcpClients(APP_URL).map(({ note }) => note),
	].filter((text) => text && !SAME.has(text));
};

test("every title, group, error and setup the docs show has a Czech text", () => {
	const missing = [...new Set(shown())].filter((text) => forReaders(text) === text);
	assert.deepEqual(missing, [], 'add them to "docs" in i18n/cs/docs.json');
});

test("the docs pages have no English text left", () => {
	const known = new Set(["Authorization: Bearer mc_…", "Streamable HTTP", "OpenAPI 3.1", "JavaScript", "REST API"]);
	const missing = [];
	for (const file of readdirSync("app/(site)/docs", { recursive: true }).filter((name) => name.endsWith(".js"))) {
		const path = `app/(site)/docs/${file}`;
		const find = texts.getFinder(all, path);
		translator.translate(readFileSync(path, "utf8"), (text, kind) => {
			const czech = find(text);
			if (czech === undefined && kind === "element" && / /.test(text.replace(/<\/?\d+\/?>|\{\d+\}/g, "").trim()) && !known.has(text)) missing.push(`${path}: ${text}`);
			return czech;
		});
	}
	// Codes like "403 forbidden" are the API's own words.
	assert.deepEqual(missing.filter((text) => !/: \d{3} [a-z_]+$|: POST /.test(text)), [], "add them to i18n/cs/docs.json");
});

test("addresses, codes and examples stay as they are", () => {
	const url = `${APP_URL}/mcp`;
	const steps = forReaders(getMcpConnectors(APP_URL)).flatMap((connector) => connector.steps);
	assert.ok(steps.some((step) => step.startsWith("Pojmenujte") && step.includes(url)));
	assert.deepEqual(forReaders(getMcpClients(APP_URL)).map(({ code }) => code), getMcpClients(APP_URL).map(({ code }) => code));
	const keep = ({ slug, endpoints }) => [slug, ...endpoints.map(({ name, path, curl }) => [name, path, curl])];
	assert.deepEqual(forReaders(getEndpointGroups(APP_URL)).map(keep), getEndpointGroups(APP_URL).map(keep));
});

test("the build keeps the actions' groups in English: the MCP server and the docs' links compare them", () => {
	const groups = new Set(getEndpointGroups(APP_URL).map(({ group }) => group));
	const files = [...readdirSync("lib/actions").map((name) => `lib/actions/${name}`), "lib/mcp/server.js", "lib/docs/reference.js", "app/(site)/docs/mcp/page.js"];
	for (const file of files) {
		const source = readFileSync(file, "utf8");
		const built = translator.translate(source, texts.getFinder(all, file));
		for (const group of groups) assert.equal(built.split(`"${group}"`).length, source.split(`"${group}"`).length, `${file}: "${group}" is translated, keep it with "${group}": "${group}" in i18n/cs/docs.json`);
	}
});
