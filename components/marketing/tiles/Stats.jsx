"use client";

import { cn } from "@/lib/utils";
import ChartSubscribers from "./ChartSubscribers.jsx";
import NumberTicker from "./NumberTicker.jsx";
import { NEW_SUBSCRIBERS, NUMBERS, SUBSCRIBERS, come, formatCount } from "./parts.jsx";
import { useStep } from "./TilePlay.jsx";
import styles from "./tile-play.module.css";

export default function Stats() {
	const step = useStep();
	return (
		<div className="overflow-hidden rounded-t-xl bg-card shadow-border">
			<div className="grid grid-cols-2 gap-px border-b border-border/60 bg-border/60 sm:grid-cols-4">
				{NUMBERS.map(({ label, value, format, change }) => (
					<div key={label} className="bg-card px-4 py-3">
						<p className="text-xs text-muted-foreground">{label}</p>
						<p className="mt-1 text-base font-semibold tabular-nums">
							{format(value)}
						</p>
						<p className={cn("mt-1 text-[11px] text-emerald-700 tabular-nums dark:text-emerald-400", come(step >= 2, styles.push))}>{change}</p>
					</div>
				))}
			</div>
			<div className="px-5 pt-4">
				<p className="text-xs text-muted-foreground">Odběratelé</p>
				<p className="mt-0.5 flex items-baseline gap-2">
					<span className="text-2xl font-semibold tracking-tight tabular-nums">
						<NumberTicker value={step ? SUBSCRIBERS : SUBSCRIBERS - NEW_SUBSCRIBERS} format={formatCount} duration={700} />
					</span>
					<span className={cn("text-xs text-emerald-700 tabular-nums dark:text-emerald-400", come(step >= 2, styles.push))}>+{NEW_SUBSCRIBERS} za 30 dní</span>
				</p>
				<ChartSubscribers className="mt-3 h-[235px]" lineClassName={come(step >= 1, styles.reveal)} />
			</div>
		</div>
	);
}
