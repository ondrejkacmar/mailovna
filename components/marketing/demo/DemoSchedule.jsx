"use client";

import { CalendarCheck, CalendarClock, ChevronLeft, ChevronRight, FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";
import { Letter, SUBSCRIBERS, formatCount } from "../tiles/parts.jsx";
import { useStep } from "../tiles/TilePlay.jsx";
import styles from "../tiles/tile-play.module.css";
import AppFrame, { Press, Status } from "./AppFrame.jsx";

const WEEK = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"];
const FIRST = -1; // December 2026 starts on a Tuesday: its first row opens with November 30.
const TODAY = 21;
const TIMES = ["6:30", "7:00", "7:30", "12:00"];

// The calendar an issue is scheduled in: the day and the time get picked, then it's confirmed.
export default function DemoSchedule() {
	const step = useStep();
	const day = TODAY + Math.min(Math.max(step - 1, 0), 3);
	const time = step >= 5 ? "7:00" : "12:00";
	const isPlanned = step >= 7;
	return (
		<AppFrame
			active="Kampaně"
			header={
				<>
					<Letter className="size-6 rounded-md text-[11px]" />
					<span className="hidden text-muted-foreground lg:inline">Kampaně /</span>
					<span className="truncate font-medium">Od pondělí vaříme nové menu</span>
					<span className="ml-auto flex items-center gap-2">
						<span key={isPlanned ? "planned" : "draft"} className={cn(isPlanned && styles.pop)}>
							{isPlanned ? <Status color="bg-sky-500">Naplánováno</Status> : <Status color="bg-muted-foreground/60">Koncept</Status>}
						</span>
						<Press icon={FlaskConical} className="hidden lg:flex">
							Test
						</Press>
					</span>
				</>
			}
			className="flex items-start justify-center bg-muted/40 p-3 sm:items-center sm:p-6"
		>
			<div className="w-full max-w-[500px] rounded-2xl bg-card p-4 shadow-border sm:p-6">
				<p className="text-base font-semibold tracking-tight">Naplánovat</p>
				<p className="mt-1 hidden text-muted-foreground sm:block">E‑mail odejde {formatCount(SUBSCRIBERS)} kontaktům. Do té doby ho můžete upravovat.</p>
				<div className="mt-3 grid gap-3 sm:mt-5 sm:grid-cols-[minmax(0,1fr)_7rem] sm:gap-6">
					<div>
						<p className="flex items-center justify-between font-medium">
							prosinec 2026
							<span className="flex gap-3 text-muted-foreground">
								<ChevronLeft className="size-4" />
								<ChevronRight className="size-4" />
							</span>
						</p>
						<div className="mt-2 grid grid-cols-7 text-center text-xs text-muted-foreground">
							{WEEK.map((name) => (
								<span key={name} className="py-1">
									{name}
								</span>
							))}
						</div>
						<div className="relative grid grid-cols-7 text-center tabular-nums">
							<Picked day={day} />
							{Array.from({ length: 35 }, (_, cell) => {
								const date = new Date(Date.UTC(2026, 11, cell + 1 + FIRST)).getUTCDate();
								const isOther = cell + FIRST < 0 || cell + FIRST > 30;
								const isPast = cell + FIRST + 1 < TODAY;
								return (
									<span
										key={cell}
										className={cn("relative flex h-8 items-center justify-center transition-colors duration-150 sm:h-9", (isOther || isPast) && "text-muted-foreground/50", !isOther && date === day && "font-medium text-background")}
									>
										{date}
									</span>
								);
							})}
						</div>
					</div>
					<div>
						<p className="hidden text-xs text-muted-foreground sm:block">Čas</p>
						<div className="grid grid-cols-4 gap-1.5 text-center tabular-nums sm:mt-2.5 sm:grid-cols-1">
							{TIMES.map((item) => (
								<span key={item} className={cn("rounded-lg py-1.5 transition-colors duration-150 sm:py-2", item === time ? ["bg-foreground font-medium text-background", step === 5 && styles.press] : "text-muted-foreground shadow-border")}>
									{item}
								</span>
							))}
						</div>
					</div>
				</div>
				<div className="mt-4 flex items-center justify-between gap-2 border-t border-border/60 pt-4">
					<span className="font-medium tabular-nums">
						{day}. prosince {time}
					</span>
					<Press key={isPlanned ? "planned" : "plan"} icon={isPlanned ? CalendarCheck : CalendarClock} isPrimary className={cn(isPlanned ? styles.pop : step >= 6 && styles.press)}>
						{isPlanned ? "Naplánováno" : "Naplánovat"}
					</Press>
				</div>
			</div>
		</AppFrame>
	);
}

// The highlight slides to the picked day.
function Picked({ day }) {
	const cell = day - 1 - FIRST;
	return (
		<span aria-hidden="true" style={{ translate: `${(cell % 7) * 100}% ${Math.floor(cell / 7) * 100}%` }} className="absolute top-0 left-0 h-8 w-1/7 transition-[translate] duration-200 ease-out motion-reduce:transition-none sm:h-9">
			<span className="mx-auto block size-full max-w-9 rounded-lg bg-foreground" />
		</span>
	);
}
