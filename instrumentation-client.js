import { SENTRY_DSN } from "@/lib/marketing/sentry";

// Mailovna's own pages only: never newsletters' websites, nor what their readers open from an email.
const HOSTS = ["mailovna.cz", "localhost"];
const READERS_PATHS = /^\/(archive|p|embed|unsubscribe|confirm|keep|summary|o|c)(\/|$)/;
const MAX_ERRORS = 5;

// Sentry's code loads with the first error, so a page where nothing breaks doesn't carry it.
if (SENTRY_DSN && HOSTS.includes(location.hostname)) {
	let count = 0;
	const report = (error) => {
		// A thrown text or a cross-origin script says nothing about where it broke; an extension's errors aren't ours.
		if (!(error instanceof Error) || /-extension:\/\//.test(error.stack ?? "") || READERS_PATHS.test(location.pathname) || ++count > MAX_ERRORS) return;
		import("@/lib/marketing/sentry-browser").then(({ reportBrowserError }) => reportBrowserError(error)).catch(() => {});
	};
	window.addEventListener("error", (event) => report(event.error));
	window.addEventListener("unhandledrejection", (event) => report(event.reason));
}
