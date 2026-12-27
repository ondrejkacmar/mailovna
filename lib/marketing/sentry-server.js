import * as Sentry from "@sentry/node";
import { SENTRY_DSN, SENTRY_OPTIONS } from "./sentry.js";

let isReady = false;

// An error no code caught, from Next.js' onRequestError (instrumentation.js). context.routePath is the route's file, like
// /campaigns/[id], so it holds no ids.
export async function reportServerError(error, request, context) {
	if (!SENTRY_DSN) return;
	try {
		if (!isReady) {
			Sentry.init({ ...SENTRY_OPTIONS, release: process.env.VERCEL_GIT_COMMIT_SHA, skipOpenTelemetrySetup: true, integrations: [Sentry.linkedErrorsIntegration()] });
			isReady = true;
		}
		Sentry.captureException(error, { tags: { side: "server", route: context?.routePath, kind: context?.routeType, method: request?.method, digest: error?.digest } });
		await Sentry.flush(2_000);
	} catch (failure) {
		console.error("[sentry]", failure.message);
	}
}
