"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CalendarClock, ChartLine, Globe, Lock, PenLine, Workflow } from "lucide-react";
import IconBrand, { AGENTS } from "@/components/IconBrand";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import DemoAutomation from "./demo/DemoAutomation.jsx";
import DemoEditor from "./demo/DemoEditor.jsx";
import DemoSchedule from "./demo/DemoSchedule.jsx";
import DemoSite from "./demo/DemoSite.jsx";
import DemoStats from "./demo/DemoStats.jsx";
import TilePlay from "./tiles/TilePlay.jsx";
import styles from "./tabs-product.module.css";

// Drawings of the app with a made-up newsletter, not pictures of it: they follow the visitor's light or dark mode, stay
// sharp on every screen and lay themselves out for a phone. Each plays its steps (tiles/TilePlay.jsx), then the next one
// comes after `time`, in ms.
const VIEWS = [
	{ id: "editor", label: "Editor", icon: PenLine, address: "mailovna.cz/campaigns", Demo: DemoEditor, steps: [300, 1200, 2000, 2350, 2700, 3200, 3700, 4900, 5200, 6700], time: 10_000, alt: "Editor s rozepsaným newsletterem a jeho náhled v telefonu" },
	{ id: "schedule", label: "Plánování", icon: CalendarClock, address: "mailovna.cz/campaigns", Demo: DemoSchedule, steps: [600, 1000, 1200, 1400, 2200, 3100, 3500], time: 6500, alt: "Kalendář s výběrem dne a hodiny, kdy má e‑mail odejít" },
	{ id: "stats", label: "Statistiky", icon: ChartLine, address: "mailovna.cz", Demo: DemoStats, steps: [200, 1200, 1350, 1500, 1650], time: 6500, alt: "Přehled s grafem růstu odběratelů" },
	{ id: "website", label: "Web", icon: Globe, address: "restaurace-na-rohu.cz", Demo: DemoSite, steps: [150, 350, 500, 650, 800, 2600, 4600], time: 7500, alt: "Web newsletteru s přihlášením k odběru a archivem, postupně ve třech vzhledech" },
	{ id: "automation", label: "Automatizace", icon: Workflow, address: "mailovna.cz/automations", Demo: DemoAutomation, steps: [200, 600, 1000, 1400, 1800, 2200, 3200, 3550, 4000], time: 7500, alt: "Uvítací série e-mailů s čekáním a podmínkou" },
];

// The views take turns while they're on screen, each for as long as the line under its tab takes to fill (the CSS), until
// the visitor picks one. With reduced motion there's no line, so they stay put.
export default function TabsProduct({ themes }) {
	const [view, setView] = useState(VIEWS[0].id);
	const [isChanged, setIsChanged] = useState(false);
	const [isPicked, setIsPicked] = useState(false);
	const [isSeen, setIsSeen] = useState(false);
	const root = useRef(null);
	const list = useRef(null);
	const next = VIEWS[(VIEWS.findIndex(({ id }) => id === view) + 1) % VIEWS.length];
	const isPlaying = isSeen && !isPicked;

	useEffect(() => {
		const observer = new IntersectionObserver(([entry]) => setIsSeen(entry.intersectionRatio >= 0.4), { threshold: [0, 0.4] });
		observer.observe(root.current);
		return () => observer.disconnect();
	}, []);

	function show(id) {
		setView(id);
		setIsChanged(true);
		// On a small phone the tabs can be wider than the screen. Only their row scrolls, never the page.
		const row = list.current;
		const tab = row.querySelector(`[data-view="${id}"]`);
		row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
	}

	return (
		<>
			<Tabs
				ref={root}
				value={view}
				onValueChange={(id) => {
					setIsPicked(true);
					show(id);
				}}
				className="items-center gap-5 sm:gap-8"
			>
				<div ref={list} className="relative -mx-4 max-w-[100vw] overflow-x-auto px-4 [scrollbar-width:none]">
					<TabsList aria-label="Ukázky aplikace" className="rounded-full p-1 group-data-horizontal/tabs:h-11">
						{VIEWS.map(({ id, label, icon: Icon, time }) => (
							<TabsTrigger key={id} value={id} data-view={id} onClick={() => setIsPicked(true)} className="gap-2 rounded-full px-2 text-xs sm:px-4 sm:text-sm">
								<Icon className="hidden sm:block" />
								{label}
								{isPlaying && id === view && <span aria-hidden="true" style={{ "--time": `${time}ms` }} onAnimationEnd={() => show(next.id)} className={styles.progress} />}
							</TabsTrigger>
						))}
					</TabsList>
				</div>
				{VIEWS.map(({ id, address, alt, steps, Demo }) => (
					<TabsContent key={id} value={id} className="w-full">
						<div className={cn("overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_40px_80px_-40px_rgb(0_0_0/0.3)] dark:shadow-border", isChanged && styles.screen)}>
							<div className="relative flex h-10 items-center justify-center border-b border-border/60">
								<span aria-hidden="true" className="absolute left-4 flex gap-1.5 max-[359px]:hidden">
									{[0, 1, 2].map((dot) => (
										<span key={dot} className="size-2.5 rounded-full bg-muted-foreground/20" />
									))}
								</span>
								<span className="flex items-center gap-1.5 rounded-md bg-muted/70 px-3 py-1 font-mono text-[11px] text-muted-foreground">
									<Lock className="size-3" />
									{address}
								</span>
							</div>
							<TilePlay steps={steps} startsEmpty={isChanged} canReplay={false} role="img" aria-label={alt} className="h-[490px] text-left select-none sm:h-[570px]">
								<Demo themes={themes} />
							</TilePlay>
						</div>
					</TabsContent>
				))}
			</Tabs>
			<div className="mt-10 flex flex-col items-center gap-4 text-center">
				<p className="text-balance text-muted-foreground">
					Všechno, co tu vidíte, zvládne i&nbsp;váš AI asistent.{" "}
					<Link href="#asistenti" className="font-medium whitespace-nowrap text-foreground underline decoration-border underline-offset-4">
						Podívejte se jak
					</Link>
				</p>
				<p aria-hidden="true" className="flex gap-2.5">
					{AGENTS.map(({ id }) => (
						<IconBrand key={id} brand={id} className="size-9" />
					))}
				</p>
			</div>
		</>
	);
}
