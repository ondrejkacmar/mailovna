"use client";

import { Check, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { HOST, Letter, PANEL, come } from "./parts.jsx";
import { useStep } from "./TilePlay.jsx";
import styles from "./tile-play.module.css";

const RECORDS = [
	["DKIM", "CNAME"],
	["Return path", "MX"],
	["DMARC", "TXT"],
];

// The newsletter's own domain: its DNS records get found one by one, then it's verified and the newsletter sends from it.
export default function Domain() {
	const step = useStep();
	const isVerified = step >= 5;
	return (
		<div className="text-xs">
			<div className={cn(PANEL, "overflow-hidden")}>
				<p className="flex h-13 items-center gap-2.5 px-4 text-[13px] font-medium">
					<Globe className="size-4 text-muted-foreground" />
					{HOST}
					<span key={isVerified ? "verified" : "waiting"} className={cn("ml-auto flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-normal shadow-border", isVerified && styles.pop)}>
						<span className={cn("size-1.5 rounded-full", isVerified ? "bg-emerald-500" : "bg-amber-500")} />
						{isVerified ? "Ověřená" : "Čeká na DNS"}
					</span>
				</p>
				{RECORDS.map(([name, type], index) => (
					<p key={name} className="flex h-10 items-center border-t border-border/60 px-4">
						<span className="w-24">{name}</span>
						<span className="font-mono text-[11px] text-muted-foreground">{type}</span>
						<Check className={cn("ml-auto size-3.5 text-emerald-600 dark:text-emerald-400", come(step >= index + 2, styles.pop))} strokeWidth={2.5} />
					</p>
				))}
			</div>
			<p className={cn(PANEL, "mt-2.5 flex h-12 items-center gap-2.5 px-4", come(isVerified, styles.push))}>
				<span className="text-muted-foreground">Odesílatel</span>
				<Letter className="ml-auto size-5 rounded-md text-[10px]" />
				<span className="truncate font-medium">ahoj@{HOST}</span>
			</p>
		</div>
	);
}
