// Errors reported to Sentry: what broke and where, never whose data it was. Subscribers' data mustn't reach it: customers
// weren't told of another processor (/dpa, 5.2). Without the DSN, which is public, nothing is reported.
export const SENTRY_DSN = process.env.NEXT_PUBLIC_MAILOVNA_SENTRY_DSN?.trim() || null;

const EMAIL = /[^\s"'<>()[\]{}=:,;/]+(?:@|%40)[^\s"'<>()[\]{}=:,;/]+/gi;
const QUERY = /\?[^\s"'<>)]*/g;
// Ids, tokens and keys, also in a path.
const CODE = /[\w-]*\d[\w-]{15,}|[\w-]{32,}/g;

export function cleanText(text) {
	return String(text ?? "").replace(EMAIL, "[e-mail]").replace(QUERY, "").replace(CODE, "[code]").slice(0, 500);
}

const cleanPath = (value) => cleanText(String(value).split(/[?#]/)[0]);

// Only what's named here goes on, so a new version of the library can't add more by itself.
export function cleanSentryEvent(event) {
	return {
		event_id: event.event_id,
		timestamp: event.timestamp,
		platform: event.platform,
		level: event.level,
		environment: event.environment,
		release: event.release,
		sdk: event.sdk,
		debug_meta: event.debug_meta,
		tags: event.tags,
		...(event.message && { message: cleanText(event.message) }),
		...(event.exception && {
			exception: {
				values: event.exception.values?.map(({ type, value, mechanism, stacktrace }) => ({
					type,
					value: cleanText(value),
					...(mechanism && { mechanism: { type: mechanism.type, handled: mechanism.handled } }),
					...(stacktrace && {
						stacktrace: { frames: stacktrace.frames?.map(({ filename, function: name, module, lineno, colno, in_app }) => ({ filename: filename?.split(/[?#]/)[0], function: name, module, lineno, colno, in_app })) },
					}),
				})),
			},
		}),
		...(event.request?.url && {
			request: { url: cleanPath(event.request.url), ...(event.request.headers?.["User-Agent"] && { headers: { "User-Agent": event.request.headers["User-Agent"] } }) },
		}),
	};
}

export const SENTRY_OPTIONS = {
	dsn: SENTRY_DSN,
	environment: process.env.NODE_ENV,
	defaultIntegrations: false,
	maxBreadcrumbs: 0,
	sendClientReports: false,
	beforeSend: cleanSentryEvent,
};
