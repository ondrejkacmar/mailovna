import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanSentryEvent, cleanText } from "../lib/marketing/sentry.js";

test("an error's text loses emails, queries, ids and tokens", () => {
	assert.equal(cleanText('E11000 dup key: { email: "jana@example.com" }'), 'E11000 dup key: { email: "[e-mail]" }');
	assert.equal(cleanText("GET https://mailovna.cz/contacts?q=jana failed"), "GET https://mailovna.cz/contacts failed");
	assert.equal(cleanText("jana%40example.com"), "[e-mail]");
	assert.equal(cleanText("no campaign 64b7f0c2a1d3e4f5a6b7c8d9"), "no campaign [code]");
	assert.equal(cleanText("Cannot read properties of undefined (reading 'title')"), "Cannot read properties of undefined (reading 'title')");
});

test("only the error, the page and the browser reach Sentry", () => {
	const event = cleanSentryEvent({
		event_id: "1",
		level: "error",
		user: { ip_address: "203.0.113.1", email: "jana@example.com" },
		server_name: "host",
		breadcrumbs: [{ message: "jana@example.com" }],
		extra: { contact: "jana@example.com" },
		contexts: { state: { contact: "jana@example.com" } },
		request: { url: "https://mailovna.cz/join/abcdef0123456789abcdef?email=jana@example.com", cookies: { session: "x" }, data: "body", headers: { "User-Agent": "Test", Cookie: "x" } },
		exception: { values: [{ type: "Error", value: "jana@example.com", stacktrace: { frames: [{ filename: "a.js?x=1", function: "f", lineno: 1, vars: { email: "jana@example.com" }, context_line: "secret" }] } }] },
	});
	assert.doesNotMatch(JSON.stringify(event), /jana|203\.0|secret|session|Cookie|body|host"/);
	assert.deepEqual(event.request, { url: "https://mailovna.cz/join/[code]", headers: { "User-Agent": "Test" } });
	assert.deepEqual(event.exception.values[0].stacktrace.frames, [{ filename: "a.js", function: "f", module: undefined, lineno: 1, colno: undefined, in_app: undefined }]);
});
