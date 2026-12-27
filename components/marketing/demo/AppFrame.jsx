import { ChevronsUpDown } from "lucide-react";
import LogoWordmark from "@/components/LogoWordmark";
import face from "@/public/marketing/tvar-petr.webp";
import { cn } from "@/lib/utils";
import { Face, Letter, MENU, NEWSLETTER } from "../tiles/parts.jsx";

// The dashboard around a drawn page: its menu from md up, where there's room for it.
export default function AppFrame({ active, header, className, children }) {
	return (
		<div className="flex h-full text-[13px]">
			<div className="hidden w-48 shrink-0 flex-col border-r border-border/60 p-3 md:flex">
				<LogoWordmark className="origin-left scale-90 px-2 pt-1.5" />
				<p className="mt-4 mb-3 flex h-9 items-center gap-2 rounded-lg px-2 font-medium shadow-border">
					<Letter className="size-5 rounded-md text-[10px]" />
					<span className="truncate">{NEWSLETTER}</span>
					<ChevronsUpDown className="ml-auto size-3.5 shrink-0 text-muted-foreground" />
				</p>
				{MENU.map(({ label, icon: Icon }) => (
					<p key={label} className={cn("flex h-8 items-center gap-2.5 rounded-lg px-2 font-medium", label === active ? "bg-muted" : "text-muted-foreground")}>
						<Icon className="size-4" />
						{label}
					</p>
				))}
				<p className="mt-auto flex items-center gap-2 px-1.5 text-xs font-medium">
					<Face image={face} />
					Jan Novák
				</p>
			</div>
			<div className="flex min-w-0 flex-1 flex-col">
				<div className="flex h-13 shrink-0 items-center gap-2 border-b border-border/60 px-3 sm:px-4">{header}</div>
				<div className={cn("relative min-h-0 flex-1 overflow-hidden", className)}>{children}</div>
			</div>
		</div>
	);
}

export function Status({ color, children }) {
	return (
		<span className="flex shrink-0 items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs whitespace-nowrap shadow-border">
			<span className={cn("size-1.5 rounded-full", color)} />
			{children}
		</span>
	);
}

export function Press({ icon: Icon, isPrimary, className, children }) {
	return (
		<span className={cn("flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium whitespace-nowrap", isPrimary ? "bg-primary text-primary-foreground" : "bg-card shadow-border", className)}>
			{Icon && <Icon className="size-3.5" />}
			{children}
		</span>
	);
}
