// The build step (next.config.mjs) that puts the Czech texts in each file. A file whose logic is English, like
// lib/format.js, has a whole Czech one in i18n/cs/files instead.
const { existsSync, readFileSync } = require("node:fs");
const { join, relative } = require("node:path");
const { getFinder, loadTexts, textFiles } = require("./texts.cjs");
const { translate } = require("./translate.cjs");

module.exports = function translateFile(source) {
	for (const path of textFiles()) this.addDependency(path);
	const file = relative(join(__dirname, ".."), this.resourcePath).replaceAll("\\", "/");
	const czech = join(__dirname, "cs/files", file);
	const hasCzechFile = existsSync(czech);
	if (hasCzechFile) this.addDependency(czech);
	return translate(hasCzechFile ? readFileSync(czech, "utf8") : source, getFinder(loadTexts(), file));
};
