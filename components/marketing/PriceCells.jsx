"use client";

import { formatPrice } from "@/lib/marketing/prices";
import { cn } from "@/lib/utils";
import IconRival from "./IconRival.jsx";
import TilePlay, { useStep } from "./tiles/TilePlay.jsx";

// When each line grows, in ms: the gaps get shorter, so they read as one wave.
const STEPS = [0, 80, 140, 180, 210];
const EASE = "duration-600 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none";

// The services' prices, each over a line as long as the price is high, which grows as it scrolls into view. In two
// columns ours has a row of its own, so four others fill the rest: its line stays on their scale, next to a chart.
export default function PriceCells({ services }) {
	const highest = Math.max(...services.map(({ price }) => price));
	return (
		<TilePlay
			as="ul"
			steps={STEPS.slice(0, services.length)}
			className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border shadow-[0_0_0_1px_var(--border)] lg:grid-cols-5"
		>
			{services.map((service, index) => (
				<Cell key={service.name} {...service} index={index} highest={highest}>
					{service.isOurs && <Columns services={services} highest={highest} />}
				</Cell>
			))}
		</TilePlay>
	);
}

// wideNote replaces the note where the cell has a row of its own.
function Cell({ name, price, note, wideNote, isOurs, index, highest, children }) {
	const isHere = useStep() > index;
	return (
		<li className={cn("relative flex flex-col p-4 sm:p-6 lg:p-5", isOurs ? "col-span-2 bg-foreground text-background lg:col-span-1" : "bg-card")}>
			<p
				className={cn(
					"flex items-center gap-2 text-sm font-medium max-[372px]:gap-1.5 max-[372px]:text-[13px] sm:gap-2.5 sm:text-[15px] lg:gap-2",
					!isOurs && "max-[352px]:flex-col max-[352px]:items-start"
				)}
			>
				<IconRival name={name} className="size-6 max-[372px]:size-5 sm:size-7" />
				{name}
			</p>
			<p className={cn("mt-3 font-display font-[480] tracking-[-0.02em] tabular-nums", isOurs ? "text-5xl max-[352px]:text-[2.5rem] sm:text-6xl lg:text-[2.6rem]" : "text-3xl sm:text-[2.6rem]", "leading-none sm:leading-none")}>
				{formatPrice(price)}
			</p>
			<p aria-hidden="true" className={cn("mt-4 h-1 rounded-full", isOurs ? "w-[calc(50%-1rem)] bg-background/20 sm:w-[calc(50%-1.5rem)] lg:w-auto" : "bg-foreground/[0.07]")}>
				<span
					style={{ width: `${(price / highest) * 100}%` }}
					className={cn("block h-full origin-left rounded-full bg-current", isHere ? cn("transition-[scale]", EASE) : "scale-x-0")}
				/>
			</p>
			{wideNote && <p className="mt-3 w-[calc(50%-1rem)] max-[352px]:w-1/2 text-[13px] leading-[1.125rem] sm:text-sm lg:hidden">{wideNote}</p>}
			{note && <p className={cn("mt-3 text-xs", isOurs ? "opacity-70" : "text-muted-foreground", wideNote && "hidden lg:block")}>{note}</p>}
			{children}
		</li>
	);
}

// The same prices as columns that rise from the cell's edge, each with its service's symbol.
function Columns({ services, highest }) {
	const step = useStep();
	return (
		<div aria-hidden="true" className="absolute right-4 bottom-0 flex h-[85%] w-[calc(50%-1.5rem)] max-w-56 items-end gap-1 overflow-hidden sm:right-6 sm:gap-1.5 lg:hidden">
			{services.map(({ name, price, isOurs }, index) => (
				<span
					key={name}
					style={{ height: `${(price / highest) * 100}%` }}
					className={cn("flex flex-1 justify-center rounded-t-lg pt-[3%]", isOurs ? "bg-current" : "bg-background/[0.18]", step > index ? cn("transition-[translate]", EASE) : "translate-y-full")}
				>
					<IconRival name={name} className="size-auto h-fit w-[64%]" />
				</span>
			))}
		</div>
	);
}
