import { CalendarClock, Send, UserPlus } from "lucide-react";
import LogoWordmark from "@/components/LogoWordmark";
import { cn } from "@/lib/utils";
import ChartSubscribers from "./tiles/ChartSubscribers.jsx";
import { Letter, MENU, NEWSLETTER, NEW_SUBSCRIBERS, NUMBERS, SUBSCRIBERS, formatCount } from "./tiles/parts.jsx";
import styles from "./signin-aside.module.css";

// Sign-in's right side: what Mailovna is for, over a drawing of the dashboard. The newsletter and its numbers are made up.
const ISSUES = [
	{ subject: "Víno měsíce: ryzlink z Pálavy", opened: "47,5 %", clicked: "7,0 %" },
	{ subject: "Pečeme si vlastní chleba", opened: "47,8 %", clicked: "7,4 %" },
	{ subject: "Recept na naši rajskou polévku", opened: "42,5 %", clicked: "6,1 %" },
	{ subject: "V pátek u nás hraje kapela", opened: "49,4 %", clicked: "9,4 %" },
];

const NOTICES = [
	{ icon: UserPlus, title: "Nová odběratelka", text: "jana@example.com, z vašeho webu" },
	{ icon: Send, title: "Newsletter odeslán", text: "4 751 čtenářů, 47,5 % otevřelo" },
	{ icon: CalendarClock, title: "Další je naplánované", text: "Nové menu, čtvrtek 7:00" },
];

const LIFTED = "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_32px_64px_-32px_rgb(0_0_0/0.28)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),0_32px_64px_-32px_rgb(0_0_0/0.9)]";
const NOTICE = "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_16px_32px_-12px_rgb(0_0_0/0.22)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),0_16px_32px_-12px_rgb(0_0_0/0.8)]";

export default function SigninAside() {
	return (
		<div className="absolute inset-0 flex flex-col pt-12 pl-12 xl:pl-16">
			<div className="max-w-md pr-8 animate-enter">
				<p className="font-display text-[2rem] leading-[1.1] font-[480] tracking-[-0.025em] text-balance">
					Rozesílejte newsletter snadno a rychle
				</p>
				<p className="mt-4 text-[15px] leading-6 text-pretty text-muted-foreground">
					Newsletter napíšete a naplánujete sami, nebo ho připraví váš AI asistent.
				</p>
			</div>
			<div style={{ "--stagger": 1 }} className="relative mt-10 min-h-0 flex-1 animate-enter">
				<div className={cn("flex h-[640px] w-[860px] overflow-hidden rounded-tl-2xl bg-card text-[13px]", LIFTED)}>
					<div className="w-44 shrink-0 border-r border-border/60 p-3">
						<LogoWordmark className="mb-5 px-2 pt-2" />
						{MENU.map(({ label, icon: Icon }, index) => (
							<p key={label} className={cn("flex h-8 items-center gap-2.5 rounded-lg px-2 text-muted-foreground", index === 0 && "bg-muted font-medium text-foreground")}>
								<Icon className="size-4" />
								{label}
							</p>
						))}
					</div>
					<div className="min-w-0 flex-1 p-5">
						<p className="flex items-center gap-2.5 text-sm font-medium">
							<Letter className="size-7 rounded-lg text-xs" />
							{NEWSLETTER}
						</p>
						<div className="mt-4 rounded-xl border border-border/60">
							<div className="grid grid-cols-4 divide-x divide-border/60 border-b border-border/60">
								{NUMBERS.map(({ label, value, format, change }) => (
									<div key={label} className="p-3.5">
										<p className="text-xs text-muted-foreground">{label}</p>
										<p className="mt-1 text-base font-semibold tabular-nums">{format(value)}</p>
										<p className="text-xs text-emerald-600 tabular-nums dark:text-emerald-400">{change}</p>
									</div>
								))}
							</div>
							<div className="p-3.5">
								<p className="text-xs text-muted-foreground">Odběratelé</p>
								<p className="mt-1 flex items-baseline gap-2">
									<span className="text-xl font-semibold tabular-nums">{formatCount(SUBSCRIBERS)}</span>
									<span className="text-xs text-emerald-600 tabular-nums dark:text-emerald-400">+{NEW_SUBSCRIBERS} za 30 dní</span>
								</p>
								<ChartSubscribers className="mt-3 h-[130px]" lineClassName={styles.chart} />
							</div>
						</div>
						<div className="mt-5 grid grid-cols-[1fr_72px_72px] gap-x-3 px-3.5 pb-2 text-xs text-muted-foreground">
							<span className="text-sm font-medium text-foreground">Kampaně</span>
							<span className="text-right">Otevřeli</span>
							<span className="text-right">Klikli</span>
						</div>
						<div className="divide-y divide-border/60 rounded-xl border border-border/60">
							{ISSUES.map(({ subject, opened, clicked }) => (
								<div key={subject} className="grid grid-cols-[1fr_72px_72px] gap-x-3 px-3.5 py-3 tabular-nums">
									<span className="truncate font-medium">{subject}</span>
									<span className="text-right">{opened}</span>
									<span className="text-right text-muted-foreground">{clicked}</span>
								</div>
							))}
						</div>
					</div>
				</div>
				<ul className={cn("absolute bottom-6 -left-8 w-80", styles.notices)}>
					{NOTICES.map(({ icon: Icon, title, text }, turn) => (
						<li key={title} style={{ "--turn": turn }} className={cn("flex items-center gap-3 rounded-2xl bg-card p-3 pr-4", NOTICE, styles.notice)}>
							<span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
								<Icon className="size-4" />
							</span>
							<p className="min-w-0 text-[13px] leading-5">
								<span className="block font-medium">{title}</span>
								<span className="block truncate text-muted-foreground">{text}</span>
							</p>
						</li>
					))}
				</ul>
				<div className="pointer-events-none absolute right-0 bottom-0 -left-16 h-24 bg-linear-to-t from-(--panel) to-transparent" />
			</div>
		</div>
	);
}
