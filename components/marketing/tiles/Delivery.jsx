"use client";

import { BrushCleaning, ChartNoAxesColumnIncreasing, Check, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { PANEL, come } from "./parts.jsx";
import { useStep } from "./TilePlay.jsx";
import styles from "./tile-play.module.css";

export default function Delivery() {
	const step = useStep();
	return (
		<ul className={cn(PANEL, "divide-y divide-border/60")}>
			<Row icon={ChartNoAxesColumnIncreasing} title="Nové kontakty po částech" text="Nejdřív malá část, zbytek až podle doručení" end={<span className="text-[11px] whitespace-nowrap text-muted-foreground">Krok 2 ze 3</span>}>
				<span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-muted">
					<span style={{ translate: step >= 1 ? "-33%" : "-67%" }} className="block h-full rounded-full bg-foreground transition-[translate] duration-600 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none" />
				</span>
			</Row>
			<Row icon={BrushCleaning} title="Čištění seznamu" text="Kdo přestal otevírat, dostane poslední výzvu" end={<Done isDone={step >= 2} />} />
			<Row icon={ShieldCheck} title="Ochrana před spamem" text="Překlepy, spamové pasti a mrtvé domény vynecháme" end={<Done isDone={step >= 3} />} />
		</ul>
	);
}

function Row({ icon: Icon, title, text, end, children }) {
	return (
		<li className="flex items-center gap-3 p-4 py-3.5">
			<span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
				<Icon className="size-4" />
			</span>
			<span className="min-w-0 flex-1">
				<span className="block font-medium">{title}</span>
				<span className="block text-[11px] leading-4 text-muted-foreground">{text}</span>
				{children}
			</span>
			{end}
		</li>
	);
}

function Done({ isDone }) {
	return (
		<span className={cn("flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground text-background", come(isDone, styles.pop))}>
			<Check className="size-3" strokeWidth={3} />
		</span>
	);
}
