"use client";

import { Clock, Mail, Split, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { PANEL, come } from "./parts.jsx";
import { useStep } from "./TilePlay.jsx";
import styles from "./tile-play.module.css";

// hasNumbers: undefined leaves out the lines under the blocks, false keeps their room.
export default function Automation({ hasNumbers, className }) {
	const step = useStep();
	return (
		<div className={cn("mx-auto max-w-[450px]", className)}>
			<Block isHere={step >= 1} icon={UserPlus} label="Když někdo" title="Začne odebírat newsletter" numbers="Vstoupilo: 402" hasNumbers={hasNumbers} />
			<Wire isHere={step >= 2} />
			<Block isHere={step >= 2} icon={Mail} label="E-mail 1, hned" title="Vítejte u nás v restauraci" numbers="Otevřelo: 70 %" hasNumbers={hasNumbers} />
			<Wire isHere={step >= 3} />
			<p className={cn("mx-auto flex h-8 w-fit items-center gap-2 rounded-full bg-card px-4 font-medium shadow-border", come(step >= 3, styles.push))}>
				<Clock className="size-3.5 text-muted-foreground" />
				Čekat 2 dny
			</p>
			<Wire isHere={step >= 4} />
			<Block isHere={step >= 4} icon={Split} label="Pokud" title="Otevřel předchozí e-mail" numbers="Ano: 268, ne: 119" hasNumbers={hasNumbers} />
			<div className={cn("relative mx-auto h-10 w-1/2", come(step >= 5, styles.appear))}>
				<span className="absolute top-0 left-1/2 h-3.5 w-px bg-foreground/25" />
				<span className="absolute inset-x-0 top-3.5 bottom-0 border-x border-t border-foreground/25" />
				{["Ano", "Ne"].map((answer, index) => (
					<span key={answer} style={{ left: index ? "75%" : "25%" }} className="absolute top-1 -translate-x-1/2 rounded-full bg-card px-2 py-0.5 text-[11px] leading-4 text-muted-foreground shadow-border">
						{answer}
					</span>
				))}
			</div>
			<div className="grid grid-cols-2 gap-2.5">
				<Block isHere={step >= 6} icon={Mail} label="E-mail 2" title="Co u nás ochutnat" numbers="Otevřelo: 64 %" hasNumbers={hasNumbers} />
				<Block isHere={step >= 6} icon={Mail} label="E-mail 2" title="Kdyby vám to uteklo" numbers="Otevřelo: 34 %" hasNumbers={hasNumbers} />
			</div>
		</div>
	);
}

function Block({ icon: Icon, label, title, numbers, hasNumbers, isHere }) {
	return (
		<div className={cn(PANEL, come(isHere, styles.push))}>
			<div className="flex min-h-14 items-center gap-2.5 px-3 py-2">
			<span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted">
				<Icon className="size-3.5" />
			</span>
			<span className="min-w-0 leading-[17px]">
				<span className="block text-[11px] text-muted-foreground">{label}</span>
				<span className="block font-medium">{title}</span>
			</span>
			</div>
			{hasNumbers !== undefined && (
				<p className="hidden border-t border-border/60 px-3 py-1 text-[11px] leading-4 text-muted-foreground tabular-nums sm:block">
					<span className={cn("inline-block", come(hasNumbers, styles.push))}>{numbers}</span>
				</p>
			)}
		</div>
	);
}

function Wire({ isHere }) {
	return <span className={cn("mx-auto block h-4 w-px bg-foreground/25", come(isHere, styles.down))} />;
}
