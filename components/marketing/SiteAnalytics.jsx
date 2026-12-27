import BarCookies from "@/components/marketing/BarCookies";
import MeasureGoal from "@/components/marketing/MeasureGoal";
import MeasureVisits from "@/components/marketing/MeasureVisits";
import { META_PIXEL_ID, POSTHOG_KEY, isAnalyticsOn } from "@/lib/marketing/analytics";

// page: "site" for the public site and "signin" for sign-in, whose visits are measured. Every other page that renders
// this is the dashboard's, where only a new account is told to Meta's pixel, once.
export default function SiteAnalytics({ page = null }) {
	if (!isAnalyticsOn()) return null;
	if (!page) return META_PIXEL_ID && <MeasureGoal pixelId={META_PIXEL_ID} />;
	return (
		<>
			<MeasureVisits posthogKey={POSTHOG_KEY} pixelId={META_PIXEL_ID} />
			{page === "site" && <BarCookies posthogKey={POSTHOG_KEY} hasAds={Boolean(META_PIXEL_ID)} />}
		</>
	);
}
