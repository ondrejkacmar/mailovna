"use client";

import tereza from "@/public/marketing/tvar-tereza.webp";
import { cn } from "@/lib/utils";
import { Active, Face, PANEL, come } from "./parts.jsx";
import { useStep } from "./TilePlay.jsx";
import styles from "./tile-play.module.css";

const formatPercent = (value) => `${Math.round(value)}\u00a0%`;

export default function Contact() {
	const step = useStep();
	return (
		<div className="flex flex-col gap-3">
			<div className={cn(PANEL, "p-4")}>
				<div className="flex items-center gap-3">
					<Face image={tereza} className="size-10" />
					<div className="min-w-0 flex-1">
						<p className="font-medium">Tereza</p>
						<p className="truncate text-xs text-muted-foreground">tereza@example.com</p>
					</div>
					<Active />
				</div>
				<div className="mt-4 grid grid-cols-2 gap-2">
					{[
						["Otevírá", 92],
						["Kliká", 38],
					].map(([label, value]) => (
						<div key={label} className="rounded-lg bg-muted/60 px-3 py-2">
							<p className="text-[11px] text-muted-foreground">{label}</p>
							<p className="mt-0.5 text-sm font-semibold tabular-nums">
								{formatPercent(value)}
							</p>
						</div>
					))}
				</div>
			</div>
			<dl className={cn(PANEL, "divide-y divide-border/60 text-xs")}>
				<Fact label="Štítky">
					<span className="flex gap-1.5">
						{["degustace", "Brno"].map((tag, index) => (
							<span key={tag} className={cn("rounded-md bg-muted px-1.5 py-0.5 font-medium", come(step >= index + 2, styles.pop))}>
								{tag}
							</span>
						))}
					</span>
				</Fact>
				<Fact label="Oblíbené">Svíčková</Fact>
				<Fact label="Segmenty">Stálí hosté</Fact>
				<Fact label="Automatizace">
					<span className={cn("block", come(step >= 4, styles.push))}>Uvítací série, e-mail 2</span>
				</Fact>
			</dl>
		</div>
	);
}

function Fact({ label, children }) {
	return (
		<div className="grid h-[38px] grid-cols-[88px_1fr] items-center gap-2 px-3.5">
			<dt className="text-muted-foreground">{label}</dt>
			<dd>{children}</dd>
		</div>
	);
}
