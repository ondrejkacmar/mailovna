"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import IconSender from "@/components/marketing/IconSender";
import { cn } from "@/lib/utils";

const KEYS = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

// Emails a business could send: a list of subjects, and the picked one open next to it, or under it on a phone. All of them are in
// the page and share one cell, so it stays as tall as the longest and nothing under it moves.
export default function LettersTrade({ sender, emails }) {
	const [picked, setPicked] = useState(0);
	const tabs = useRef([]);
	const id = useId();

	function onKeyDown(event) {
		if (!KEYS[event.key]) return;
		event.preventDefault();
		const next = (picked + KEYS[event.key] + emails.length) % emails.length;
		setPicked(next);
		tabs.current[next].focus();
	}

	return (
		<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
			<div role="tablist" aria-label="Příklady e‑mailů" aria-orientation="vertical" onKeyDown={onKeyDown} className="grid gap-1 lg:sticky lg:top-24">
				{emails.map(({ id: name, subject, when }, index) => (
					<button
						key={name}
						ref={(node) => void (tabs.current[index] = node)}
						type="button"
						role="tab"
						id={`${id}-${name}`}
						aria-selected={index === picked}
						aria-controls={`${id}-${name}-email`}
						tabIndex={index === picked ? 0 : -1}
						onClick={() => setPicked(index)}
						className={cn(
							"cursor-pointer rounded-2xl px-4 py-3 text-left outline-none transition-colors duration-150 focus-visible:ring-3 focus-visible:ring-ring/50",
							index === picked ? "bg-card shadow-float" : "hover:bg-foreground/[0.04]"
						)}
					>
						<span className="block text-[15px] font-medium">{subject}</span>
						<span className="mt-0.5 block text-sm text-pretty text-muted-foreground">{when}</span>
					</button>
				))}
			</div>
			<div className="grid">
				{emails.map(({ id: name, subject, photo, title, text, button }, index) => (
					<article
						key={name}
						role="tabpanel"
						id={`${id}-${name}-email`}
						aria-labelledby={`${id}-${name}`}
						className={cn("col-start-1 row-start-1 self-start overflow-hidden rounded-3xl bg-card shadow-float", index === picked ? "animate-enter" : "invisible")}
					>
						<div className="flex items-center gap-3 border-b border-border/70 px-5 py-4 sm:px-7">
							{index === picked && <IconSender name={sender} />}
							<p className="min-w-0">
								<span className="block truncate text-sm font-medium">{sender}</span>
								<span className="block truncate text-sm text-muted-foreground">{subject}</span>
							</p>
						</div>
						<div className="px-5 py-6 sm:px-7 sm:py-8">
							<p className="text-2xl leading-tight font-semibold tracking-tight text-balance">{title}</p>
							{photo && <Image src={photo} alt="" sizes="(min-width: 64rem) 34rem, 100vw" className="mt-5 aspect-[16/9] w-full rounded-xl object-cover" />}
							{text.map((paragraph) => (
								<p key={paragraph} className="mt-4 text-[15px] leading-7 text-pretty">
									{paragraph}
								</p>
							))}
							<p className="mt-6">
								<span className="inline-block rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">{button}</span>
							</p>
						</div>
					</article>
				))}
			</div>
		</div>
	);
}
