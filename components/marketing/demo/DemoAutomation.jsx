"use client";

import { ChevronLeft, Clock, Mail, Split, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import Automation from "../tiles/Automation.jsx";
import { useStep } from "../tiles/TilePlay.jsx";
import styles from "../tiles/tile-play.module.css";
import AppFrame, { Press, Status } from "./AppFrame.jsx";

const PARTS = [
	{ icon: Mail, label: "E-mail" },
	{ icon: Clock, label: "Čekat" },
	{ icon: Split, label: "Podmínka" },
];

// A welcome series gets built block by block, then turned on, and its numbers come in.
export default function DemoAutomation() {
	const step = useStep();
	const isOn = step >= 8;
	return (
		<AppFrame
			active="Automatizace"
			header={
				<>
					<ChevronLeft className="size-4 shrink-0 text-muted-foreground" />
					<span className="truncate font-medium">Uvítání čtenářů</span>
					<span key={isOn ? "on" : "off"} className={cn(isOn && styles.pop)}>
						{isOn ? <Status color="bg-emerald-500">Zapnuto</Status> : <Status color="bg-muted-foreground/60">Vypnuto</Status>}
					</span>
					<span className="ml-auto flex items-center gap-4">
						<span className="hidden items-center gap-1.5 text-muted-foreground sm:flex">
							<Users className="size-3.5" />
							Lidé
						</span>
						<Press isPrimary={!isOn} className={cn(step === 7 && styles.press)}>
							{isOn ? "Vypnout" : "Zapnout"}
						</Press>
					</span>
				</>
			}
			className="bg-muted/40 px-3 pt-5 sm:px-6 sm:pt-6"
		>
			<div className="absolute top-6 left-6 hidden w-36 rounded-xl bg-card p-2 shadow-border lg:block">
				{PARTS.map(({ icon: Icon, label }) => (
					<p key={label} className="flex h-10 items-center gap-2.5 px-1.5 font-medium">
						<span className="flex size-7 items-center justify-center rounded-lg bg-muted">
							<Icon className="size-3.5" />
						</span>
						{label}
					</p>
				))}
			</div>
			<Automation hasNumbers={step >= 9} className="lg:translate-x-16" />
		</AppFrame>
	);
}
