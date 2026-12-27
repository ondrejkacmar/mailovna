"use client";

import Image from "next/image";
import wine from "@/public/marketing/clanek-vino.webp";
import bread from "@/public/marketing/clanek-chleba.webp";
import music from "@/public/marketing/clanek-hudba.webp";
import soup from "@/public/marketing/clanek-polevka.webp";
import { cn } from "@/lib/utils";
import ChartSubscribers from "../tiles/ChartSubscribers.jsx";
import NumberTicker from "../tiles/NumberTicker.jsx";
import { Letter, NEWSLETTER, NEW_SUBSCRIBERS, NUMBERS, PANEL, SUBSCRIBERS, come, formatCount } from "../tiles/parts.jsx";
import { useStep } from "../tiles/TilePlay.jsx";
import styles from "../tiles/tile-play.module.css";
import AppFrame from "./AppFrame.jsx";

const ISSUES = [
	{ image: wine, subject: "Víno měsíce: ryzlink z Pálavy", opened: "47,5 %" },
	{ image: bread, subject: "Pečeme si vlastní chleba", opened: "47,8 %" },
	{ image: soup, subject: "Recept na naši rajskou polévku", opened: "42,5 %" },
	{ image: music, subject: "V pátek u nás hraje kapela", opened: "49,4 %" },
];
const GREEN = "text-emerald-700 tabular-nums dark:text-emerald-400";

export default function DemoStats() {
	const step = useStep();
	return (
		<AppFrame
			active="Přehled"
			header={
				<>
					<Letter className="size-6 rounded-md text-[11px]" />
					<span className="font-medium">{NEWSLETTER}</span>
					<span className="ml-auto flex rounded-lg bg-muted p-0.5 text-xs font-medium">
						<span className="px-2.5 py-1 text-muted-foreground">7 dní</span>
						<span className="rounded-md bg-card px-2.5 py-1 shadow-border">30 dní</span>
					</span>
				</>
			}
			className="flex flex-col gap-2.5 p-3 sm:gap-3 sm:p-4"
		>
			<div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
				{NUMBERS.map(({ label, value, format, change }) => (
					<div key={label} className={cn(PANEL, "px-3.5 py-2.5 sm:py-3.5")}>
						<p className="text-xs text-muted-foreground">{label}</p>
						<p className="mt-0.5 text-lg font-semibold tracking-tight tabular-nums">
							{format(value)}
						</p>
						<p className={cn("text-[11px]", GREEN, come(step >= 2, styles.push))}>{change}</p>
					</div>
				))}
			</div>
			<div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[1.7fr_1fr]">
				<div className={cn(PANEL, "flex min-h-0 flex-col overflow-hidden px-3.5 pt-3.5 sm:px-4")}>
					<p className="text-xs text-muted-foreground">Odběratelé</p>
					<p className="mt-0.5 flex items-baseline gap-2">
						<span className="text-2xl font-semibold tracking-tight tabular-nums">
							<NumberTicker value={step ? SUBSCRIBERS : SUBSCRIBERS - NEW_SUBSCRIBERS} format={formatCount} duration={700} />
						</span>
						<span className={cn("text-xs", GREEN, come(step >= 2, styles.push))}>+{NEW_SUBSCRIBERS} za 30 dní</span>
					</p>
					<div className="relative mt-3 min-h-0 flex-1">
						<ChartSubscribers className="absolute inset-0 h-full" lineClassName={come(step >= 1, styles.reveal)} />
					</div>
				</div>
				<div className={cn(PANEL, "hidden px-4 pt-3.5 lg:block")}>
					<p className="flex justify-between text-xs text-muted-foreground">
						Poslední e‑maily <span>Otevřeli</span>
					</p>
					{ISSUES.map(({ image, subject, opened }, index) => (
						<p key={subject} className={cn("mt-3.5 flex items-center gap-2.5", come(step >= index + 2, styles.push))}>
							<Image src={image} alt="" sizes="40px" className="h-6 w-10 shrink-0 rounded-md object-cover" />
							<span className="truncate font-medium">{subject}</span>
							<span className="ml-auto shrink-0 tabular-nums">{opened}</span>
						</p>
					))}
				</div>
			</div>
		</AppFrame>
	);
}
