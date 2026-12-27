"use client";

import Image from "next/image";
import { Heading1, ImagePlus, RectangleHorizontal } from "lucide-react";
import menu from "@/public/marketing/clanek-menu.webp";
import { cn } from "@/lib/utils";
import { PANEL, come } from "./parts.jsx";
import { useStep } from "./TilePlay.jsx";
import styles from "./tile-play.module.css";

const BLOCKS = [
	{ icon: Heading1, label: "Nadpis 1" },
	{ icon: ImagePlus, label: "Obrázek" },
	{ icon: RectangleHorizontal, label: "Rámeček" },
];

export default function Editor() {
	const step = useStep();
	return (
		<div className={cn(PANEL, "relative mx-auto h-[395px] max-w-[450px] overflow-hidden")}>
			<p className="flex gap-3 border-b border-border/60 px-5 py-3 text-xs">
				<span className="text-muted-foreground">Předmět</span>
				<span className="font-medium">Od pondělí vaříme nové menu</span>
			</p>
			<div className="px-6 pt-5 text-sm leading-6">
				<p className="text-lg font-semibold tracking-tight">Nové menu je tady</p>
				<p className="mt-1.5">Od pondělí vaříme čtyři nová jídla a k nim domácí dezert. Přijďte ochutnat.</p>
				<p className="mt-2 h-6">
					<span className={cn("inline-block whitespace-nowrap", step >= 1 ? styles.type : "opacity-0")}>Svíčková zůstává, nebojte.</span>
				</p>
				<div className="relative mt-3">
					<div className={cn("overflow-hidden rounded-lg", come(step >= 4, styles.push))}>
						<Image src={menu} alt="" sizes="400px" className="h-[92px] w-full sm:h-[118px] object-cover object-[50%_60%]" />
					</div>
					<p className={cn("mt-3 rounded-lg bg-muted px-4 py-3", come(step >= 8, styles.push))}>Stůl rezervujete odpovědí na tenhle e‑mail.</p>
					{(step === 2 || step === 3) && <Menu picked={step - 2} className="top-0" />}
					{step >= 5 && step <= 7 && <Menu picked={step - 5} className="bottom-0" />}
				</div>
			</div>
		</div>
	);
}

// What / opens: the highlight goes down to the block that's added next.
function Menu({ picked, className }) {
	return (
		<div className={cn("absolute left-0 w-44 rounded-xl bg-popover p-1 text-xs shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_12px_24px_-8px_rgb(0_0_0/0.18)] dark:shadow-border", styles.pop, className)}>
			<div className="relative">
				<span style={{ translate: `0 ${picked * 100}%` }} className="absolute inset-x-0 top-0 h-8 rounded-lg bg-muted transition-[translate] duration-150 ease-out" />
				{BLOCKS.map(({ icon: Icon, label }) => (
					<p key={label} className="relative flex h-8 items-center gap-2.5 px-1.5">
						<span className="flex size-5 items-center justify-center rounded-md bg-card shadow-border">
							<Icon className="size-3 text-muted-foreground" />
						</span>
						{label}
					</p>
				))}
			</div>
		</div>
	);
}
