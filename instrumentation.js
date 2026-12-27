import { getConfigProblems } from "./lib/config.js";

// Runs once when a server starts, before it takes requests. Builds skip it, so they need no secrets.
export function register() {
	const problems = getConfigProblems();
	if (problems.length > 0) throw new Error(`Mailovna can't start. ${problems.join(" ")}`);
}

export async function onRequestError(error, request, context) {
	if (process.env.NEXT_RUNTIME !== "nodejs") return;
	const { reportServerError } = await import("./lib/marketing/sentry-server.js");
	await reportServerError(error, request, context);
}
