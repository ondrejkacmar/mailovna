"use client";

import { CalendarCheck, CalendarClock } from "lucide-react";
import { cn } from "@/lib/utils";
import { PANEL, come } from "./parts.jsx";
import { useStep } from "./TilePlay.jsx";
import styles from "./tile-play.module.css";

const WEEK = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"];

export default function Schedule() {
	const step = useStep();
	const day = Math.min(Math.max(step - 1, 0), 3);
	const isPlanned = step >= 7;
	return (
		<div className={cn(PANEL, "p-4")}>
			<p className="text-xs text-muted-foreground">Den</p>
			<div className="relative mt-2.5 grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
				{WEEK.map((name) => (
					<span key={name} className="rounded-lg bg-muted/70 py-2.5">
						{name}
					</span>
				))}
				<span className="absolute inset-0 grid grid-cols-7 gap-1">
					<span
						style={{ translate: `calc(${day} * (100% + 4px))` }}
						className={cn("rounded-lg bg-foreground py-2.5 font-medium text-background transition-[translate] duration-150 ease-out motion-reduce:transition-none", come(step > 0, styles.pop))}
					>
						{WEEK[day]}
					</span>
				</span>
			</div>
			<p className="mt-5 text-xs text-muted-foreground">Čas</p>
			<div className="mt-2.5 flex gap-1.5 text-xs tabular-nums">
				{["6:30", "7:00", "12:00"].map((time) => (
					<span key={time} className={cn("rounded-full px-3 py-1.5 text-muted-foreground shadow-border", time === "7:00" && step >= 5 && ["bg-foreground font-medium text-background", styles.press])}>
						{time}
					</span>
				))}
			</div>
			<p className={cn("mt-5 flex h-9 items-center justify-center gap-2 rounded-lg bg-primary font-medium text-primary-foreground", step >= 6 && styles.press)}>
				<span key={isPlanned ? "planned" : "plan"} className={cn("flex items-center gap-2", isPlanned && styles.pop)}>
					{isPlanned ? <CalendarCheck className="size-4" /> : <CalendarClock className="size-4" />}
					{isPlanned ? "Naplánováno na čtvrtek 7:00" : "Naplánovat"}
				</span>
			</p>
		</div>
	);
}
