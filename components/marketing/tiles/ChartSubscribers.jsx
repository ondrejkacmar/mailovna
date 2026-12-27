import { useId } from "react";
import { cn } from "@/lib/utils";

// Made-up: each day's subscribers in the last 30 days, and in the 30 before, as heights in the chart's 100.
const NOW = [47, 48.6, 50.6, 52.2, 53.6, 54.6, 55.3, 56.5, 57.7, 58.6, 59.5, 60.6, 61.2, 62.3, 63.4, 64.1, 66, 68.2, 69.8, 71.6, 73.7, 75.6, 78.8, 80, 81.6, 82.3, 83.4, 84.4, 84.5, 85];
const BEFORE = [10, 11, 12.2, 13.1, 14, 15.1, 15.9, 17, 18, 19.2, 20.4, 21.6, 22.5, 23.8, 25, 26.6, 28.4, 30.8, 32.6, 33.6, 34.7, 36, 37, 38.8, 40.4, 41.4, 42.2, 43.1, 44, 45.6];
const draw = (heights) => `M${heights.map((height, day) => `${((day / (heights.length - 1)) * 100).toFixed(2)} ${(100 - height).toFixed(1)}`).join("L")}`;
const LINE = draw(NOW);

// Subscribers over the last 30 days, with the 30 before them dashed.
export default function ChartSubscribers({ className, lineClassName }) {
	const id = useId();
	return (
		<svg viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("block w-full", className)}>
			<defs>
				<linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0.1" stopColor="currentColor" stopOpacity="0.14" />
					<stop offset="1" stopColor="currentColor" stopOpacity="0" />
				</linearGradient>
			</defs>
			<path d="M0 0.4H100M0 33.3H100M0 66.6H100" stroke="var(--border)" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
			<g className={lineClassName}>
				<path d={`${LINE}V100H0Z`} fill={`url(#${id})`} />
				<path d={draw(BEFORE)} fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.25" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
				<path d={LINE} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
			</g>
		</svg>
	);
}
