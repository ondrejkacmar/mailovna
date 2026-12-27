import Link from "next/link";
import { ArrowRight } from "lucide-react";
import IconBrand, { AGENTS } from "@/components/IconBrand";
import { Button } from "@/components/ui/button";
import { getHelpHref } from "@/lib/help";
import { cn } from "@/lib/utils";
import styles from "./section-agents.module.css";

// What each assistant does in turn, with the action it calls (lib/actions).
const TASKS = {
	chatgpt: ["napíše další e‑mail", "create_campaign"],
	claude: ["naplánuje rozeslání na čtvrtek", "schedule_campaign"],
	cursor: ["newsletter odešle, až řeknete ano", "send_campaign"],
	codex: ["řekne, kolik lidí e‑mail otevřelo", "get_campaign_report"],
	"grok-bot": ["nahraje vaše odběratele", "import_contacts"],
};
const TURNS = AGENTS.filter(({ id }) => TASKS[id]);
const LINKS = [
	{ label: "Co asistent zvládne", href: getHelpHref("api-and-ai", "same-actions") },
	{ label: "Nastavení MCP", href: "/docs/mcp" },
	{ label: "Přehled API", href: "/docs/api" },
	{ label: "Dokumentace", href: "/docs" },
];

export default function SectionAgents({ headingClassName }) {
	return (
		<section id="asistenti" className="scroll-mt-20 px-2 pt-28 sm:px-4 sm:pt-36">
			<div className="dark mx-auto max-w-[calc(var(--site-width)+2rem)] overflow-hidden rounded-[2rem] bg-[oklch(0.16_0_0)] text-foreground ring-1 ring-white/10 ring-inset">
				<div className="relative isolate flex flex-col items-center px-5 py-16 text-center sm:px-10 sm:py-24">
					<div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-dots opacity-60" />
					<h2 className={cn("max-w-2xl font-display text-4xl leading-[1.08] font-[480] tracking-[-0.03em] text-balance sm:text-5xl", headingClassName)}>Váš AI asistent zvládne všechno, co vy</h2>
					<ul aria-hidden="true" className="mt-12 flex gap-2.5 sm:mt-14 sm:gap-4">
						{TURNS.map(({ id }, turn) => (
							<li key={id} style={{ "--turn": turn }} className={styles.agent}>
								<IconBrand brand={id} className="size-11 sm:size-14" />
							</li>
						))}
					</ul>
					<ul className={styles.tasks}>
						{TURNS.map(({ id, name }, turn) => (
							<li key={id} style={{ "--turn": turn }} className={styles.task}>
								<p className="font-display text-[1.75rem] leading-[1.15] font-[480] tracking-[-0.02em] text-balance sm:text-[2.5rem] motion-reduce:text-2xl">
									{name} {TASKS[id][0]}
								</p>
								<code className="rounded-full bg-white/[0.06] px-3 py-1 font-mono text-xs text-muted-foreground ring-1 ring-white/10">{TASKS[id][1]}</code>
							</li>
						))}
					</ul>
					<p className="mt-10 max-w-xl text-[15px] leading-7 text-balance text-muted-foreground">
						ChatGPT, Claude a Grok Bot připojíte přihlášením do Mailovny. Claude Code, Cursor a Codex přes API klíč.
					</p>
					<Button asChild size="lg" className="mt-6 h-11 px-5 text-[15px]">
						<Link href={getHelpHref("api-and-ai", "ai-assistants")}>Jak asistenta připojit</Link>
					</Button>
					<ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm font-medium">
						{LINKS.map(({ label, href }) => (
							<li key={href}>
								<Link href={href} className="group/link inline-flex items-center gap-1.5 rounded-sm">
									{label}
									<ArrowRight aria-hidden="true" className="size-4 text-muted-foreground transition-[translate] duration-150 group-hover/link:translate-x-0.5" />
								</Link>
							</li>
						))}
					</ul>
				</div>
			</div>
		</section>
	);
}
