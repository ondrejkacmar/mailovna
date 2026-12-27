import { captureException, dedupeIntegration, httpContextIntegration, init, linkedErrorsIntegration } from "@sentry/browser";
import { SENTRY_OPTIONS } from "./sentry.js";

init({ ...SENTRY_OPTIONS, integrations: [dedupeIntegration(), linkedErrorsIntegration(), httpContextIntegration()] });

export const reportBrowserError = (error) => captureException(error, { tags: { side: "browser" }, mechanism: { type: "generic", handled: false } });
