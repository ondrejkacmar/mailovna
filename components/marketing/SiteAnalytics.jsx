import BarCookies from "@/components/marketing/BarCookies";
import MeasureGoal from "@/components/marketing/MeasureGoal";
import MeasureVisits from "@/components/marketing/MeasureVisits";
import SkipOwnVisits from "@/components/marketing/SkipOwnVisits";
import { META_PIXEL_ID, POSTHOG_KEY, isAnalyticsOn } from "@/lib/marketing/analytics";

// page: "site" for the public site and "signin" for sign-in, whose visits are measured. Every other page that renders
// this is the dashboard's, where only a new account is told to Meta's pixel, once, and an admin's browser stops being
// measured.
export default async function SiteAnalytics({ page = null }) {
	if (!isAnalyticsOn()) return null;
	if (!page) {
		const { getSession, isAdmin } = await import("@/lib/auth");
		if (isAdmin((await getSession())?.user)) return <SkipOwnVisits />;
		return META_PIXEL_ID && <MeasureGoal pixelId={META_PIXEL_ID} />;
	}
	return (
		<>
			<MeasureVisits posthogKey={POSTHOG_KEY} pixelId={META_PIXEL_ID} />
			{page === "site" && <BarCookies posthogKey={POSTHOG_KEY} hasAds={Boolean(META_PIXEL_ID)} />}
		</>
	);
}
