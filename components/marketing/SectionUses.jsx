"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import IconSender from "@/components/marketing/IconSender";
import MoreUses from "@/components/marketing/MoreUses";
import { USES } from "@/lib/marketing/uses";
import { cn } from "@/lib/utils";
import styles from "./section-uses.module.css";

const TURN_MS = 3600;

// Who a newsletter is for: the headline takes turns, drawn over like the page's title, while the photo under it changes and
// the inbox next to it moves to an email that group could send. It turns only on screen, stops under the pointer, and a click on an email picks it.
export default function SectionUses({ headingClassName }) {
	const section = useRef(null);
	const [turn, setTurn] = useState(0);
	const [isSeen, setIsSeen] = useState(false);
	const [isHeld, setIsHeld] = useState(false);
	const [isMoreOpen, setIsMoreOpen] = useState(false);

	useEffect(() => {
		const observer = new IntersectionObserver(([entry]) => setIsSeen(entry.isIntersecting), { threshold: 0.3 });
		observer.observe(section.current);
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		if (!isSeen || isHeld || isMoreOpen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const timer = setTimeout(() => setTurn((turn + 1) % USES.length), TURN_MS);
		return () => clearTimeout(timer);
	}, [turn, isSeen, isHeld, isMoreOpen]);

	return (
		<section
			id="vyuziti"
			ref={section}
			className="mx-auto grid w-full grid-cols-1 max-w-(--site-width) scroll-mt-14 items-center gap-x-16 gap-y-8 px-4 pt-28 sm:px-6 sm:pt-36 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:px-8"
		>
			<div>
				<h2 className={cn(headingClassName, "text-[min(2.4rem,9vw)] leading-[1.08] sm:text-5xl sm:leading-[1.08]")}>
					Emailing pro
					<span className="sr-only"> {USES.map(({ group }) => group).join(", ")}</span>
					<span aria-hidden="true" key={turn} className={styles.group}>
						<span className={styles.marked}>{USES[turn].group}</span>
					</span>
				</h2>
				<div className="mt-5 grid max-w-md text-lg leading-7 text-pretty text-muted-foreground sm:leading-8">
					{USES.map(({ group, text }, index) => (
						<p key={group} aria-hidden={index !== turn} className={cn(styles.text, index === turn && styles.shown)}>
							{text}
						</p>
					))}
				</div>
				<div aria-hidden="true" className={styles.photos}>
					{USES.map(({ group, photo }, index) => (
						<Image key={group} src={photo} alt="" sizes="(min-width: 64rem) 36rem, 100vw" className={cn(styles.photo, index === turn && styles.current)} />
					))}
				</div>
			</div>
			<div>
				<ul
					aria-label="Příklady e‑mailů"
					style={{ "--turn": turn }}
					className={styles.inbox}
					onPointerEnter={(event) => event.pointerType === "mouse" && setIsHeld(true)}
					onPointerLeave={() => setIsHeld(false)}
					onFocus={(event) => event.target.matches(":focus-visible") && setIsHeld(true)}
					onBlur={() => setIsHeld(false)}
				>
					{USES.map(({ from, subject, at }, index) => (
						<li key={from}>
							<button type="button" aria-pressed={index === turn} onClick={() => setTurn(index)} className={styles.mail}>
								<IconSender name={from} />
								<span className="min-w-0 flex-1">
									<span className="flex items-baseline gap-3">
										<span className={cn("truncate text-[15px] font-medium", styles.from)}>{from}</span>
										<span className="ml-auto shrink-0 text-xs text-muted-foreground">{at}</span>
									</span>
									<span className="mt-0.5 block truncate text-sm text-muted-foreground">{subject}</span>
								</span>
							</button>
						</li>
					))}
				</ul>
				<MoreUses className={styles.mail} onOpenChange={setIsMoreOpen} />
			</div>
		</section>
	);
}
