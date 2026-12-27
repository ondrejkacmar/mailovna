"use client";

import Image from "next/image";
import { THEME_COLORS_CLASS } from "@/lib/marketing/theme-colors";
import { cn } from "@/lib/utils";
import { ISSUES, NEWSLETTER, SUBSCRIBERS, come, formatCount } from "../tiles/parts.jsx";
import { useStep } from "../tiles/TilePlay.jsx";
import styles from "../tiles/tile-play.module.css";

const BUTTON = "rounded-(--button-radius) bg-(--site-accent) font-medium text-(--site-on-accent)";
const FIRST_THEME_STEP = 5;

// The newsletter's website turning through three of the app's themes (lib/marketing/demo-themes.js). Without the animation it stays in the
// last one.
export default function DemoSite({ themes }) {
	const step = useStep();
	const turn = Math.max(step - FIRST_THEME_STEP, 0);
	const theme = themes[turn];
	return (
		<div style={theme.site} className={cn("relative h-full overflow-hidden bg-(--site-background) text-[13px] text-(--site-text) transition-colors duration-300 motion-reduce:transition-none", THEME_COLORS_CLASS)}>
			<div className="flex h-13 items-center gap-2.5 border-b border-(--site-text)/10 px-4 sm:px-6">
				<Mark className="size-6 text-[11px]" />
				<span style={theme.heading}>{NEWSLETTER}</span>
				<span className={cn("ml-auto px-3 py-1.5 text-xs", BUTTON)}>Odebírat</span>
			</div>
			<div className="flex flex-col items-center px-4 pt-7 text-center sm:pt-10">
				<Mark className={cn("size-11 text-lg sm:size-13", come(step >= 1, styles.pop))} />
				<p style={theme.heading} className="mt-3 text-[30px] leading-9 sm:mt-4 sm:text-[40px] sm:leading-11">
					{NEWSLETTER}
				</p>
				<p className="mt-1.5 text-balance opacity-65 sm:text-[15px]">Nové menu, akce a recepty z naší kuchyně.</p>
				<p className="mt-4 flex w-full max-w-88 items-center justify-between rounded-(--button-radius) border border-(--site-text)/15 p-1 pl-4 sm:mt-5">
					<span className="opacity-50">vas@email.cz</span>
					<span className={cn("px-4 py-2", BUTTON)}>Odebírat</span>
				</p>
				<p className="mt-3 hidden text-xs opacity-55 sm:block">Čte nás {formatCount(SUBSCRIBERS)} lidí. Odhlásit se můžete kdykoli.</p>
			</div>
			<div className="mx-auto max-w-[880px] px-4 pt-6 sm:px-6 sm:pt-7">
				<p className="border-b border-(--site-text)/10 pb-2.5 text-xs opacity-65">Nejnovější</p>
				<div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
					{ISSUES.map(({ title, date, image }, index) => (
						<div key={title} className={cn(come(step >= Math.min(index + 1, FIRST_THEME_STEP), styles.push), index > 1 && "hidden sm:block")}>
							<Image src={image} alt="" sizes="(max-width: 639px) 45vw, 210px" className="aspect-[1.9] w-full rounded-(--image-radius) object-cover" />
							<p className="mt-2 text-[11px] opacity-55">{date}</p>
							<p style={theme.heading} className="mt-0.5 text-[13px] leading-[17px] text-balance">
								{title}
							</p>
						</div>
					))}
				</div>
			</div>
			<p className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-0.5 rounded-full bg-card p-1 font-sans text-xs font-medium text-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_12px_24px_-8px_rgb(0_0_0/0.3)] dark:shadow-border sm:bottom-4">
				{themes.map(({ id, name, site }, index) => (
					<span key={id} className={cn("flex items-center gap-2 rounded-full py-1.5 pr-3 pl-3.5 transition-colors duration-200", index === turn && "bg-muted")}>
						<span style={site} className={cn("flex", THEME_COLORS_CLASS)}>
							{["bg-(--site-background)", "bg-(--site-text)", "bg-(--site-accent)"].map((color) => (
								<span key={color} className={cn("-ml-1.5 size-3 rounded-full ring-1 ring-foreground/15", color)} />
							))}
						</span>
						{name}
					</span>
				))}
			</p>
		</div>
	);
}

function Mark({ className }) {
	return <span className={cn("flex shrink-0 items-center justify-center rounded-[28%] bg-(--site-text) font-sans font-semibold text-(--site-background)", className)}>R</span>;
}
