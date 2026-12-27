import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, describe, test } from "node:test";
import { COMPARED_SIZES, PRICES, RIVALS, YEARLY_MONTHS_PAID, findPrice, getComparedPlan, getSaving, getYearlyMonth } from "../lib/marketing/prices.js";
import { COMPARISONS, getComparison } from "../lib/marketing/comparisons.js";
import { SEARCH_PATHS } from "../lib/marketing/pages.js";
import { TRADES } from "../lib/marketing/trades.js";

test("the calculator picks the cheapest plan that covers both the emails and the subscribers", () => {
	assert.ok(PRICES[0].price > 0, "no free plan");
	assert.equal(findPrice(500, 4).id, "starter");
	assert.equal(findPrice(1_001, 1).id, "growth");
	assert.equal(findPrice(4_000, 1).id, "growth", "4,000 emails fit, 4,000 subscribers don't");
	assert.equal(findPrice(10_000, 5).id, "pro", "an issue every week");
	assert.equal(findPrice(5_000, 30).id, "scale");
	assert.equal(findPrice(300_000, 4), null);
	// As the service's own price list says with VAT.
	assert.deepEqual(RIVALS.find(({ name }) => name === "Emailkampane.cz").prices, [351, 956, 2_045, 4_054]);
	for (const rival of RIVALS) {
		for (const size of COMPARED_SIZES.keys()) {
			const saving = getSaving(rival, size);
			assert.ok(saving > 0 && getYearlyMonth(getComparedPlan(size)) * 100 <= rival.prices[size] * (100 - saving), `${rival.name}: never more than the prices say`);
		}
	}
	for (const [index, plan] of PRICES.entries()) {
		if (index > 0) assert.ok(plan.price > PRICES[index - 1].price && plan.emails > PRICES[index - 1].emails);
	}
	for (const [index, plan] of PRICES.entries()) {
		if (index > 0) assert.ok(plan.price / plan.subscribers < PRICES[index - 1].price / PRICES[index - 1].subscribers, "a bigger plan costs less per subscriber");
	}
	assert.equal(PRICES.filter((plan) => plan.isRecommended).length, 1);
	assert.equal(YEARLY_MONTHS_PAID, 10);
	assert.deepEqual(PRICES.map((plan) => Math.round(getYearlyMonth(plan))), [199, 399, 649, 1_299]);
});

test("the headline's animation has a turn for each comparison", async () => {
	const css = await readFile(new URL("../components/marketing/headline-savings.module.css", import.meta.url), "utf8");
	const [, round, turn] = /turn ([\d.]+)s linear calc\(var\(--turn\) \* ([\d.]+)s\)/.exec(css);
	assert.equal(round / turn, RIVALS.filter((rival) => rival.isInHeadline).length);
});

test("every compared service has a page of its own, with both sides of every row and what it does better", () => {
	assert.deepEqual(COMPARISONS.map(({ name }) => name).sort(), RIVALS.map(({ name }) => name).sort());
	for (const { slug, name, rival, rows, choose } of COMPARISONS) {
		assert.equal(getComparison(slug).rival, rival);
		for (const [feature, ours, theirs] of rows) assert.ok(ours?.text && theirs?.text, `${name}: ${feature}`);
		assert.ok(rows.some(([, ours, theirs]) => theirs.has && ours.has === false), `${name}: what they do and Mailovna doesn't`);
		assert.ok(choose.ours.length && choose.theirs.length, name);
	}
	assert.equal(getComparison("neni"), null);
});

test("each trade's page has whole emails and links to help sections that are there", async () => {
	for (const { path, emails, works, questions } of Object.values(TRADES)) {
		assert.ok(SEARCH_PATHS.includes(path));
		assert.equal(new Set(emails.map(({ id }) => id)).size, 6, "as its heading says");
		for (const { subject, when, title, text, button } of emails) assert.ok(subject && when && title && text.length && button, subject);
		for (const [, , [slug, section]] of works) {
			const source = await readFile(new URL(`../app/(site)/help/${slug}/page.js`, import.meta.url), "utf8");
			if (section) assert.ok(source.includes(`id="${section}"`), `${slug}#${section}`);
		}
		assert.ok(questions.every(([question, answer]) => question.endsWith("?") && answer));
	}
});

test("the DNS guide shows the records the app asks for", async () => {
	const guide = await readFile(new URL("../app/(site)/nastaveni-dns-pro-newsletter/page.js", import.meta.url), "utf8");
	const [ses, records, provider] = await Promise.all(["ses", "domain-records", "email-provider/ses"].map((name) => readFile(new URL(`../lib/${name}.js`, import.meta.url), "utf8")));
	for (const [source, text] of [[ses, ".dkim.amazonses.com"], [ses, "v=spf1 include:amazonses.com ~all"], [ses, "10 feedback-smtp."], [records, "v=DMARC1; p=none;"], [provider, '"bounce"']]) {
		assert.ok(source.includes(text) && guide.includes(text), text);
	}
});

describe("the public site", () => {
	let proxy;
	let NextRequest;
	const open = (path) => proxy(new NextRequest(`http://localhost:3000${path}`, { headers: { host: "localhost:3000" } }));

	before(async () => {
		process.env.MAILCHEAP_CLOUD = "true";
		({ proxy } = await import("../proxy.js"));
		({ NextRequest } = await import("next/server"));
	});

	after(() => {
		delete process.env.MAILCHEAP_CLOUD;
	});

	test("visitors get the landing page at / and its pages, and the dashboard asks them to sign in", async () => {
		assert.equal(new URL((await open("/")).headers.get("x-middleware-rewrite")).pathname, "/uvod");
		for (const path of ["/obchodni-podminky", "/ochrana-osobnich-udaju", "/dpa", "/srovnani", ...COMPARISONS.map(({ path }) => path), ...SEARCH_PATHS]) {
			const { headers } = await open(path);
			assert.equal(headers.get("location") ?? headers.get("x-middleware-rewrite"), null, path);
		}
		assert.match((await open("/contacts")).headers.get("location"), /\/signin/);
		assert.match((await open("/billing/checkout?plan=growth&interval=year")).headers.get("location"), /\/signin\?next=.*growth/, "a plan picked on the page waits for sign-in");
	});

	test("the previous homepage and the page behind Začít are open to visitors", async () => {
		for (const path of ["/v2", "/zacit"]) {
			const { headers } = await open(path);
			assert.equal(headers.get("location") ?? headers.get("x-middleware-rewrite"), null, path);
		}
	});

	test("Začít leads to sign-in as someone new, a public page", async () => {
		const { START, TRY } = await import("../lib/marketing/start.js");
		assert.equal(TRY.href, START.href);
		const { headers } = await open("/signin?start");
		assert.equal(headers.get("location") ?? headers.get("x-middleware-rewrite"), null);
	});

	test("every page the footer links to is public", async () => {
		const { siteExtensions } = await import("../lib/marketing/site-extensions.js");
		const links = siteExtensions.footer.columns.flatMap(({ links }) => links).filter(({ isExternal }) => !isExternal);
		for (const { href } of links) {
			const { headers } = await open(href.replace(/#.*/, ""));
			assert.equal(headers.get("location"), null, href);
			assert.doesNotMatch(headers.get("x-middleware-rewrite") ?? "", /_not-on/, href);
		}
	});
});

test("the terms' clauses and anchors that others point to are there", async () => {
	const read = (path) => readFile(new URL(`../app/(site)/${path}/page.js`, import.meta.url), "utf8");
	for (const [page, source] of [["obchodni-podminky", await read("obchodni-podminky")], ["dpa", await read("dpa")]]) {
		for (const [, id] of source.matchAll(/href="#([\w-]+)"/g)) assert.ok(source.includes(`id="${id}"`), `${page}#${id}`);
		const clauses = new Set([...source.matchAll(/(?<=>|^)\s*(\d+\.\d+)(?= )/gm)].map(([, number]) => number));
		const [, refunds = ""] = /Výjimkou jsou případy podle čl\. ([\d., a]+) a všechny/.exec(source) ?? [];
		for (const number of refunds.match(/\d+\.\d+/g) ?? []) assert.ok(clauses.has(number), `${page} ${number}`);
	}
	assert.match(await read("obchodni-podminky"), /id="refunds"/, "the footer links to it");
});

test("the app sells the plans the landing page shows", async () => {
	const [plans, english, { formatUsd }] = await Promise.all([import("../i18n/cs/files/lib/plans.js"), import("../lib/plans.js"), import("../i18n/cs/files/lib/format.js")]);
	assert.deepEqual(Object.keys(plans).sort(), Object.keys(english).sort());
	assert.equal(plans.CURRENCY, "czk");
	assert.deepEqual(
		plans.PLANS.map(({ id, monthlyPrice, emailsPerMonth, subscribers }) => ({ id, monthlyPrice, emailsPerMonth, subscribers })),
		PRICES.map(({ id, price, emails, subscribers }) => ({ id, monthlyPrice: price, emailsPerMonth: emails, subscribers }))
	);
	for (const plan of plans.PLANS) {
		assert.ok(english.PLAN_IDS.includes(plan.id) && plan.signupScale > 0, plan.id);
		assert.deepEqual(plans.parseLookupKey(plans.getLookupKey(plan.id, "year")), { plan: plan.id, interval: "year" });
	}
	assert.equal(formatUsd(plans.getPrice(plans.getPlan("scale"), "year")), "15\u00a0590\u00a0Kč");
});
