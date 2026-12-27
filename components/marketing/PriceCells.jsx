"use client";

import { formatPrice } from "@/lib/marketing/prices";
import { cn } from "@/lib/utils";
import IconRival from "./IconRival.jsx";
import TilePlay, { useStep } from "./tiles/TilePlay.jsx";

// When each line grows, in ms: the gaps get shorter, so they read as one wave.
const STEPS = [0, 80, 140, 180];

// The services' prices, each over a line as long as the price is high, which grows as it scrolls into view.
export default function PriceCells({ services }) {
	return (
		<TilePlay
			as="ul"
			steps={STEPS.slice(0, services.length)}
			className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border shadow-[0_0_0_1px_var(--border)] lg:grid-cols-4"
		>
			{services.map((service, index) => (
				<Cell key={service.name} {...service} index={index} highest={Math.max(...services.map(({ price }) => price))} />
			))}
		</TilePlay>
	);
}

function Cell({ name, price, note, isOurs, index, highest }) {
	const isHere = useStep() > index;
	return (
		<li className={cn("flex flex-col p-4 sm:p-6", isOurs ? "bg-foreground text-background" : "bg-card")}>
			<p className="flex items-center gap-2 text-sm font-medium sm:gap-2.5 sm:text-[15px]">
				<IconRival name={name} className="size-6 sm:size-7" />
				{name}
			</p>
			<p className="mt-3 font-display text-3xl leading-none font-[480] tracking-[-0.02em] tabular-nums sm:text-[2.6rem]">
				{formatPrice(price)}
			</p>
			<p aria-hidden="true" className={cn("mt-4 h-1 rounded-full", isOurs ? "bg-background/20" : "bg-foreground/[0.07]")}>
				<span
					style={{ width: `${(price / highest) * 100}%` }}
					className={cn("block h-full origin-left rounded-full bg-current", isHere ? "transition-[scale] duration-600 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none" : "scale-x-0")}
				/>
			</p>
			{note && <p className={cn("mt-3 text-xs", isOurs ? "opacity-70" : "text-muted-foreground")}>{note}</p>}
		</li>
	);
}
