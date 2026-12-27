// Translates MailCheap's English source into Czech as it's built, so the shared files stay as upstream has them and its
// changes merge without conflicts. The texts are in i18n/cs/*.json, by file: { "components/X.jsx": { "English": "Česky" } },
// with "*" for any file. What has no translation stays in English; `node scripts/mailovna/texts.mjs` lists it.
//
// A text is one of:
// - an element's children, as a whole: <p>Sent to <b>{count}</b> people</p> is "Sent to <0>{0}</0> people"
// - a template literal: `Up to ${max} rows` is "Up to {0} rows"
// - a string: "Email me a code"
// - a text between tags in a template with HTML that has no translation as a whole: `<p>It expires soon. ${why}</p>` is
//   "It expires soon."
// - a string compared with a translated one, by file: "compare: Next" is the one in `label === "Next"`
// A text that has to stay as it is in one file, though "*" translates it, is there as itself: "Type": "Type".
// A translation can move, repeat or drop the numbered parts, and count with them: "{0} {0|řádek|řádky|řádků}".
const { parse } = require("@babel/parser");

const SKIPPED_KEYS = new Set(["loc", "start", "end", "range", "leadingComments", "trailingComments", "innerComments", "extra", "tokens", "errors"]);
const SKIPPED_ATTRIBUTES = /^(className|id|href|src|name|type|key|variant|size|rel|target|method|action|role|data-.*)$/;
const PLURAL = '((n) => { const v = Math.abs(typeof n === "number" ? n : Number(String(n).replace(/[\\s,\\u00a0]/g, ""))); return v === 1 ? ONE : v >= 2 && v <= 4 && Number.isInteger(v) ? FEW : MANY; })';

// JSX's own whitespace rules: lines are trimmed and joined with a space, and spaces within a line stay.
function cleanJsxText(value) {
	const lines = value.split(/\r\n|\n|\r/);
	const last = lines.findLastIndex((line) => /[^ \t]/.test(line));
	return lines
		.map((line, index) => {
			let text = line.replace(/\t/g, " ");
			if (index > 0) text = text.replace(/^ +/, "");
			if (index < lines.length - 1) text = text.replace(/ +$/, "");
			return text && index !== last && lines.length > 1 ? `${text} ` : text;
		})
		.join("");
}

const isLiteralContainer = (node) => node.type === "JSXExpressionContainer" && node.expression.type === "StringLiteral";
const isEmptyContainer = (node) => node.type === "JSXExpressionContainer" && node.expression.type === "JSXEmptyExpression";
const isElement = (node) => node.type === "JSXElement" || node.type === "JSXFragment";
const hasOwnText = (node) => node.children.some((child) => child.type === "JSXText" && /\p{L}/u.test(child.value));

// An element's children as one text, with its expressions ({0}) and elements (<0>…</0>) numbered in their order.
function readChildren(node) {
	const values = [];
	const elements = [];
	const read = (children) =>
		children
			.map((child) => {
				if (child.type === "JSXText") return cleanJsxText(child.value);
				if (isLiteralContainer(child)) return child.expression.value;
				if (isEmptyContainer(child)) return "";
				if (!isElement(child)) return `{${values.push(child) - 1}}`;
				const index = elements.push(child) - 1;
				return hasOwnText(child) ? `<${index}>${read(child.children)}</${index}>` : `<${index}/>`;
			})
			.join("");
	const text = read(node.children);
	return { text: text.trim(), before: /^\s/.test(text) ? " " : "", after: /\s$/.test(text) ? " " : "", values, elements };
}

function readTemplate(node) {
	return node.quasis.map((quasi, index) => quasi.value.cooked + (index < node.expressions.length ? `{${index}}` : "")).join("");
}

function toPlural(expression, forms) {
	const [one, few, many] = forms.map((form) => JSON.stringify(form));
	return `${PLURAL.replace("ONE", () => one).replace("FEW", () => few).replace("MANY", () => many)}(${expression})`;
}

// In a template with HTML: a text from a tag (or the template's edge) to the next one, and the page's language.
const HTML_TEXT = /<html lang="en"|(?<=^|>)[^<>]+(?=<|$)/g;

const PART = /\{(\d+)((?:\|[^|{}]*){3})?\}|<(\d+)\/>|<(\d+)>|<\/(\d+)>/g;

const escapeTemplate = (text) => text.replace(/[`\\]|\$\{/g, "\\$&");

function* readParts(text) {
	let from = 0;
	for (const match of text.matchAll(PART)) {
		if (match.index > from) yield { text: text.slice(from, match.index) };
		const [, value, forms, empty, open, close] = match;
		if (value !== undefined) yield { value: Number(value), forms: forms?.slice(1).split("|") };
		else if (empty !== undefined) yield { empty: Number(empty) };
		else if (open !== undefined) yield { open: Number(open) };
		else yield { close: Number(close) };
		from = match.index + match[0].length;
	}
	if (from < text.length) yield { text: text.slice(from) };
}

const isComparison = (parent) => parent?.type === "BinaryExpression" && parent.operator !== "+";

// Strings that are code, not copy: imports, object keys, what's compared, CSS classes and the like.
function isCode(node, parent, key) {
	if (!parent) return false;
	if (/^(Import|Export)/.test(parent.type) || parent.type === "Directive" || parent.type === "SwitchCase") return true;
	if ((parent.type === "ObjectProperty" || parent.type === "MemberExpression") && (key === "key" || key === "property")) return true;
	if (isComparison(parent)) return true;
	// A field in the database, not its label.
	if (parent.type === "ObjectProperty" && /^(path|ref)$/.test(parent.key.name)) return true;
	// A select option's value or a unit, like value="days", next to the same word as its label.
	if ((/^(value|unit)$/.test(parent.name?.name) || (key === "value" && parent.key?.name === "value")) && /^[a-z_-]+$/.test(node.value ?? "")) return true;
	if (parent.type === "JSXAttribute") return SKIPPED_ATTRIBUTES.test(String(parent.name.name));
	if (parent.type === "CallExpression") {
		const { callee } = parent;
		const name = callee.name ?? callee.property?.name;
		return /^(cn|cva|includes|startsWith|endsWith|has|get|set|append|delete|describe|import|require|getItem|setItem|updateCleanup)$/.test(name);
	}
	return parent.type === "TaggedTemplateExpression";
}

// find(text, kind) returns a text's translation, or undefined to leave it as it is.
function translate(source, find) {
	const ast = parse(source, { sourceType: "module", plugins: ["jsx"] });

	const render = (node, parent, key) => renderRange(node.start, node.end, collect(node, parent, key));

	function renderRange(start, end, edits) {
		let out = "";
		let from = start;
		for (const edit of edits.sort((a, b) => a.start - b.start)) {
			out += source.slice(from, edit.start) + edit.text;
			from = edit.end;
		}
		return out + source.slice(from, end);
	}

	function collect(node, parent, key) {
		if (isElement(node) && hasOwnText(node)) {
			const edit = translateChildren(node);
			if (edit) return [...collectOpening(node), edit];
		}
		if (node.type === "TemplateLiteral" && node.expressions.length > 0 && !isCode(node, parent, key)) {
			const translation = find(readTemplate(node), "template");
			if (translation !== undefined) return [{ start: node.start, end: node.end, text: toTemplate(translation, node) }];
		}
		const htmlEdits = node.type === "TemplateLiteral" && node.expressions.length > 0 && !isCode(node, parent, key) ? translateHtml(node) : [];
		const plain = node.type === "StringLiteral" ? node.value : node.type === "TemplateLiteral" && node.expressions.length === 0 ? node.quasis[0].value.cooked : null;
		if (plain && !isCode(node, parent, key)) {
			// { unit: "days" } can be a value or a label: it's translated only as "unit: days".
			const isUnit = key === "value" && parent?.key?.name === "unit";
			const translation = find(isUnit ? `unit: ${plain}` : plain, "string");
			if (translation === undefined) return [];
			const text = JSON.stringify(translation);
			return [{ start: node.start, end: node.end, text: parent?.type === "JSXAttribute" ? `{${text}}` : text }];
		}
		if (plain && isComparison(parent)) {
			const translation = find(`compare: ${plain}`, "compare");
			return translation === undefined ? [] : [{ start: node.start, end: node.end, text: JSON.stringify(translation) }];
		}
		const edits = htmlEdits;
		for (const [name, child] of Object.entries(node)) {
			if (SKIPPED_KEYS.has(name)) continue;
			for (const item of Array.isArray(child) ? child : [child]) if (item?.type) edits.push(...collect(item, node, name));
		}
		return edits;
	}

	function translateHtml(node) {
		if (!node.quasis.some((quasi) => /<\/?[a-z]/.test(quasi.value.raw))) return [];
		return node.quasis.flatMap((quasi) =>
			[...quasi.value.raw.matchAll(HTML_TEXT)].flatMap((match) => {
				const text = match[0].trim();
				const translation = text && find(text, "html");
				if (!translation) return [];
				const start = quasi.start + match.index + match[0].indexOf(text);
				return [{ start, end: start + text.length, text: escapeTemplate(translation) }];
			})
		);
	}

	const collectOpening = (node) => (node.openingElement ? collect(node.openingElement, node, "openingElement") : []);

	function translateChildren(node) {
		if (node.children.length === 0) return null;
		const { text, before, after, values, elements } = readChildren(node);
		const found = find(text, "element");
		if (found === undefined) return null;
		// The spaces around it stay, like in <b>{list}<span> except </span>{other}</b>.
		const translation = `${before}${found.trim()}${after}`;
		const tag = (index, isEmpty) => {
			const element = elements[index];
			if (isEmpty) return render(element, node, "children");
			const opening = element.openingElement ?? element.openingFragment;
			return renderRange(opening.start, opening.end, collect(opening, element, "openingElement"));
		};
		let out = "";
		for (const part of readParts(translation)) {
			if (part.text !== undefined) out += `{${JSON.stringify(part.text)}}`;
			else if (part.value !== undefined) {
				const container = render(values[part.value], node, "children");
				out += part.forms ? `{${toPlural(container.slice(1, -1), part.forms)}}` : container;
			} else if (part.empty !== undefined) out += tag(part.empty, true);
			else if (part.open !== undefined) out += tag(part.open, false);
			else {
				const closing = elements[part.close].closingElement ?? elements[part.close].closingFragment;
				out += source.slice(closing.start, closing.end);
			}
		}
		return { start: node.children[0].start, end: node.children.at(-1).end, text: out };
	}

	function toTemplate(translation, node) {
		const parts = [...readParts(translation)].map((part) => {
			if (part.text !== undefined) return escapeTemplate(part.text);
			if (part.value === undefined) throw new Error(`An element in a string: ${translation}`);
			const expression = render(node.expressions[part.value], node, "expressions");
			return `\${${part.forms ? toPlural(expression, part.forms) : expression}}`;
		});
		return `\`${parts.join("")}\``;
	}

	return render(ast.program, null, null);
}

module.exports = { translate, readParts };
