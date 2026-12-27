"use client";

import filip from "@/public/marketing/tvar-filip.webp";
import hana from "@/public/marketing/tvar-hana.webp";
import karel from "@/public/marketing/tvar-karel.webp";
import marie from "@/public/marketing/tvar-marie.webp";
import petr from "@/public/marketing/tvar-petr.webp";
import tereza from "@/public/marketing/tvar-tereza.webp";
import { cn } from "@/lib/utils";
import { Active, Face, HOST, PANEL, come } from "./parts.jsx";
import { useStep } from "./TilePlay.jsx";
import styles from "./tile-play.module.css";

const READERS = [
	{ email: "tereza@example.com", face: tereza, date: "23. 12. 2026" },
	{ email: "karel@example.com", face: karel, date: "21. 12. 2026" },
	{ email: "hana@example.com", face: hana, date: "18. 12. 2026" },
	{ email: "filip@example.com", face: filip, date: "15. 12. 2026" },
	{ email: "marie@example.com", face: marie, date: "11. 12. 2026" },
	{ email: "petr@example.com", face: petr, date: "8. 12. 2026" },
];

// Someone signs up on the site, the API takes them and they come first on the list.
export default function Signup() {
	const step = useStep();
	return (
		<div>
			<div className={cn(PANEL, "p-3")}>
				<p className="font-mono text-[11px] text-muted-foreground">{HOST}</p>
				<p className="mt-2 flex items-center justify-between rounded-lg p-1 pl-3 text-xs shadow-border">
					<span className={cn("inline-block whitespace-nowrap", step >= 1 ? styles.type : "opacity-0")}>tereza@example.com</span>
					<span className={cn("rounded-md bg-primary px-2.5 py-1.5 text-[11px] font-medium text-primary-foreground", step >= 2 && styles.press)}>Odebírat</span>
				</p>
			</div>
			<Wire isOn={step >= 3} />
			<p className={cn("mx-auto flex w-fit gap-2 rounded-full bg-foreground px-3 py-1 font-mono text-[11px] text-background", come(step >= 3, styles.pop))}>
				<span className="font-bold">POST</span>
				<span className="opacity-70">/api/v1/contacts</span>
				<span className={cn("text-emerald-400 dark:text-emerald-700", come(step >= 4, styles.pop))}>201</span>
			</p>
			<Wire isOn={step >= 4} />
			<div className={cn(PANEL, "overflow-hidden text-xs")}>
				<p className="grid grid-cols-[1fr_88px] gap-2 px-3.5 py-2 text-[11px] text-muted-foreground sm:grid-cols-[1fr_88px_72px]">
					<span>E-mail</span>
					<span>Stav</span>
					<span className="hidden text-right sm:block">Přidáno</span>
				</p>
				<div className="h-[200px] overflow-hidden">
					<div className={step >= 5 ? "transition-transform duration-450 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none" : "-translate-y-10"}>
						{READERS.map(({ email, face, date }, index) => (
							<div key={email} className={cn("grid h-10 grid-cols-[1fr_88px] items-center gap-2 border-t border-border/60 px-3.5 sm:grid-cols-[1fr_88px_72px]", index === 0 && ["bg-muted/60", come(step >= 5, styles.appear)])}>
								<span className="flex min-w-0 items-center gap-2.5">
									<Face image={face} />
									<span className="truncate">{email}</span>
								</span>
								<span className="justify-self-start">
									<Active />
								</span>
								<span className="hidden text-right whitespace-nowrap text-muted-foreground tabular-nums sm:block">{date}</span>
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}

function Wire({ isOn }) {
	return <span className={cn("mx-auto block h-4 w-px bg-foreground/25", come(isOn, styles.down))} />;
}
