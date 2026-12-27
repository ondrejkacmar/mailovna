"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { capture, isAllowed, subscribeToConsent, trackPixel } from "@/lib/marketing/measure";

// Pages, the sections someone gets to, the intro's sound turned on, and the steps shared markup names with data-goal.
export default function MeasureVisits({ posthogKey, pixelId }) {
	const pathname = usePathname();
	const hasAds = useSyncExternalStore(subscribeToConsent, () => isAllowed("ads"), () => false);

	useEffect(() => {
		capture(posthogKey, "$pageview");
		const seen = new Set();
		const observer = new IntersectionObserver(
			(entries) => {
				for (const { isIntersecting, target } of entries) {
					if (!isIntersecting || seen.has(target.id)) continue;
					seen.add(target.id);
					capture(posthogKey, "section_viewed", { section: target.id });
				}
			},
			{ rootMargin: "-40% 0px" }
		);
		document.querySelectorAll("main section[id]").forEach((section) => observer.observe(section));
		let hasSound = false;
		const onVolume = ({ target }) => {
			if (hasSound || target.muted) return;
			hasSound = true;
			capture(posthogKey, "video_sound_on");
		};
		document.addEventListener("volumechange", onVolume, true);
		return () => {
			observer.disconnect();
			document.removeEventListener("volumechange", onVolume, true);
		};
	}, [pathname, posthogKey]);

	useEffect(() => {
		if (hasAds) trackPixel(pixelId, "PageView");
	}, [pathname, pixelId, hasAds]);

	useEffect(() => {
		const onGoal = ({ type, target }) => {
			const step = target.closest?.("[data-goal]");
			if (!step || (step.tagName === "FORM") !== (type === "submit")) return;
			const { goal, goalPlan, goalInterval } = step.dataset;
			capture(posthogKey, goal, { ...(goalPlan && { plan: goalPlan }), ...(goalInterval && { interval: goalInterval }) });
		};
		document.addEventListener("submit", onGoal, true);
		document.addEventListener("click", onGoal, true);
		return () => {
			document.removeEventListener("submit", onGoal, true);
			document.removeEventListener("click", onGoal, true);
		};
	}, [posthogKey]);

	return null;
}
