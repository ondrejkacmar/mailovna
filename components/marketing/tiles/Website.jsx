"use client";

import Image from "next/image";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { HOST, ISSUES, Letter, NEWSLETTER } from "./parts.jsx";
import { useStep } from "./TilePlay.jsx";

// The newsletter's website, which scrolls down to its issues.
export default function Website() {
	const step = useStep();
	return (
		<div className="overflow-hidden rounded-t-xl bg-card shadow-border">
			<div className="relative z-10 flex h-9 items-center justify-center border-b border-border/60 bg-card">
				<span className="absolute left-3 flex gap-1">
					{[0, 1, 2].map((dot) => (
						<span key={dot} className="size-2 rounded-full bg-muted-foreground/20" />
					))}
				</span>
				<span className="flex items-center gap-1.5 rounded-md bg-muted/70 px-2.5 py-1 font-mono text-[11px]">
					<Lock className="size-2.5 text-muted-foreground" />
					{HOST}
				</span>
			</div>
			<div className="h-[330px] overflow-hidden lg:h-[380px] xl:h-[425px]">
				<div className={cn("px-5", step >= 1 ? "-translate-y-[216px] transition-transform duration-1000 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none" : "translate-y-0")}>
					<div className="flex h-[216px] flex-col items-center justify-center text-center">
						<Letter className="size-10 rounded-xl text-base" />
						<p className="mt-3 text-2xl font-semibold tracking-tight">{NEWSLETTER}</p>
						<p className="mt-1 text-muted-foreground">Nové menu, akce a recepty z naší kuchyně.</p>
						<p className="mt-4 flex w-64 items-center justify-between rounded-lg p-1 pl-3 shadow-border">
							<span className="text-muted-foreground">vas@email.cz</span>
							<span className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">Odebírat</span>
						</p>
					</div>
					<div className="grid grid-cols-2 gap-x-3 gap-y-4 pt-2">
						{ISSUES.map(({ title, date, image }) => (
							<div key={title}>
								<Image src={image} alt="" sizes="(max-width: 768px) 45vw, 230px" className="aspect-[1.6] w-full rounded-lg object-cover" />
								<p className="mt-2 text-[11px] text-muted-foreground">{date}</p>
								<p className="mt-0.5 text-xs leading-4 font-semibold text-balance">{title}</p>
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
