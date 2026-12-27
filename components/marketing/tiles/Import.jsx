"use client";

import { Check, FileSpreadsheet } from "lucide-react";
import IconRival from "@/components/marketing/IconRival";
import filip from "@/public/marketing/tvar-filip.webp";
import hana from "@/public/marketing/tvar-hana.webp";
import petr from "@/public/marketing/tvar-petr.webp";
import { cn } from "@/lib/utils";
import NumberTicker from "./NumberTicker.jsx";
import { Active, Face, PANEL, SUBSCRIBERS, come, formatCount } from "./parts.jsx";
import { useStep } from "./TilePlay.jsx";
import styles from "./tile-play.module.css";

const READERS = [
	["hana@example.com", hana],
	["petr@example.com", petr],
	["filip@example.com", filip],
];

export default function Import() {
	const step = useStep();
	return (
		<div className="flex flex-col gap-3">
			<p className="flex flex-wrap gap-1.5 text-xs font-medium">
				{["Ecomail", "SmartEmailing", "Emailkampane.cz"].map((name) => (
					<span key={name} className="flex items-center gap-1.5 rounded-lg bg-card py-1 pr-2.5 pl-1.5 shadow-border">
						<IconRival name={name} className="size-5" />
						{name}
					</span>
				))}
			</p>
			<div className={cn(PANEL, "p-4")}>
				<p className="flex items-center gap-3">
					<span className="flex size-9 items-center justify-center rounded-lg bg-muted">
						<FileSpreadsheet className="size-4" />
					</span>
					<span className="flex-1">
						<span className="block font-medium">odberatele.csv</span>
						<span className="block text-xs text-muted-foreground tabular-nums">{formatCount(SUBSCRIBERS + 52)} řádků</span>
					</span>
					<span className={cn("flex size-5 items-center justify-center rounded-full bg-foreground text-background", come(step >= 2, styles.pop))}>
						<Check className="size-3" strokeWidth={3} />
					</span>
				</p>
				<p className="mt-4 h-1.5 rounded-full bg-muted">
					<span className={cn("block h-full origin-left rounded-full bg-foreground", step ? "transition-[scale] duration-1200 ease-out motion-reduce:transition-none" : "scale-x-0")} />
				</p>
				<p className="mt-3 flex justify-between gap-2 text-xs tabular-nums">
					<span>
						<span className="font-semibold">
							<NumberTicker value={step ? SUBSCRIBERS : 0} format={formatCount} duration={1200} />
						</span>{" "}
						přidáno
					</span>
					<span className={cn("text-muted-foreground", come(step >= 2, styles.pop))}>52 vynecháno</span>
				</p>
			</div>
			<ul className={cn(PANEL, "divide-y divide-border/60 text-xs")}>
				{READERS.map(([email, face], index) => (
					<li key={email} className={cn("flex h-11 items-center gap-2.5 px-3.5", come(step >= index + 2, styles.push))}>
						<Face image={face} />
						<span className="min-w-0 flex-1 truncate">{email}</span>
						<Active />
					</li>
				))}
			</ul>
		</div>
	);
}
