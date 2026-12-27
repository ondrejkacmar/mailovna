"use client";

import Image from "next/image";
import { Bold, Eye, Heading2, ImagePlus, Italic, List, Monitor, Send, Smartphone } from "lucide-react";
import menu from "@/public/marketing/clanek-menu.webp";
import { cn } from "@/lib/utils";
import PhoneMail from "../tiles/PhoneMail.jsx";
import { Letter, come } from "../tiles/parts.jsx";
import { useStep } from "../tiles/TilePlay.jsx";
import styles from "../tiles/tile-play.module.css";
import AppFrame, { Press, Status } from "./AppFrame.jsx";

const TOOLS = [Bold, Italic, Heading2, List, ImagePlus];

// An issue gets written, then previewed in Gmail on a phone. Without the animation it's the written issue with its
// preview open.
export default function DemoEditor() {
	const step = useStep();
	const isPreviewed = step >= 9;
	return (
		<AppFrame
			active="Kampaně"
			header={
				<>
					<Letter className="size-6 rounded-md text-[11px]" />
					<span className="hidden text-muted-foreground lg:inline">Kampaně /</span>
					<span className="truncate font-medium">Nový e‑mail</span>
					<span className="ml-auto flex items-center gap-2">
						<Status color="bg-muted-foreground/60">Koncept</Status>
						<Press icon={Eye} className={cn(step >= 8 && styles.press)}>
							Náhled
						</Press>
						<Press icon={Send} isPrimary className="hidden sm:flex">
							Odeslat
						</Press>
					</span>
				</>
			}
			className="p-3 pb-0 sm:p-4 sm:pb-0"
		>
			<div className="h-full overflow-hidden rounded-t-xl bg-card shadow-border">
				<Field label="Předmět">
					<span className={cn("inline-block truncate font-medium", step >= 1 ? styles.type : "opacity-0")}>Od pondělí vaříme nové menu</span>
				</Field>
				<Field label="Text náhledu" className="hidden sm:flex">
					<span className={cn("inline-block truncate text-muted-foreground", step >= 2 ? styles.type : "opacity-0")}>Čtyři nová jídla a domácí dezert</span>
				</Field>
				<div className="flex gap-5 border-b border-border/60 px-4 py-2.5 text-muted-foreground">
					{TOOLS.map((Icon, index) => (
						<Icon key={index} className="size-3.5" />
					))}
				</div>
				<div className="mx-auto max-w-lg px-4 pt-5 text-sm leading-6 sm:px-6 sm:pt-7">
					<p className={cn("text-lg leading-6 font-semibold tracking-tight text-balance sm:text-xl", come(step >= 3, styles.push))}>Nové menu je tady</p>
					<p className={cn("mt-2.5", come(step >= 4, styles.push))}>Dobrý den,</p>
					<p className={cn("mt-1", come(step >= 5, styles.push))}>od pondělí vaříme čtyři nová jídla a k nim domácí dezert. Svíčková zůstává, nebojte.</p>
					<div className={cn("mt-4 overflow-hidden rounded-lg", come(step >= 6, styles.push))}>
						<Image src={menu} alt="" sizes="(max-width: 639px) 90vw, 470px" className="h-28 w-full object-cover object-[50%_60%] sm:h-40" />
					</div>
					<div className={come(step >= 7, styles.push)}>
						<p className="mt-4 font-semibold">Co ochutnáte</p>
						<ul className="mt-1 list-disc pl-5 marker:text-muted-foreground">
							<li>pečený candát s rajčaty a hráškem</li>
							<li>hovězí líčka na červeném víně</li>
						</ul>
					</div>
				</div>
			</div>
			<div className={cn("absolute inset-0 bg-black/60 transition-opacity duration-300 motion-reduce:transition-none", isPreviewed ? "opacity-100" : "opacity-0")} />
			<div
				className={cn(
					"absolute inset-x-0 top-4 flex flex-col items-center transition-[translate,opacity] duration-600 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
					isPreviewed ? "translate-y-0 opacity-100" : "translate-y-full opacity-0",
				)}
			>
				<p className="mb-4 flex rounded-full bg-neutral-900 p-1 text-xs font-medium text-white ring-1 ring-white/10">
					<span className="flex items-center gap-1.5 px-3 py-1">
						<Monitor className="size-3" />
						Počítač
					</span>
					<span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-black">
						<Smartphone className="size-3" />
						Mobil
					</span>
				</p>
				<PhoneMail hasMail isOpen={step >= 10} className="h-[480px] w-66 sm:h-[540px] sm:w-70" />
			</div>
		</AppFrame>
	);
}

function Field({ label, className, children }) {
	return (
		<p className={cn("flex gap-3 border-b border-border/60 px-4 py-2.5", className)}>
			<span className="w-14 shrink-0 text-muted-foreground sm:w-20">{label}</span>
			<span className="min-w-0 flex-1">{children}</span>
		</p>
	);
}
