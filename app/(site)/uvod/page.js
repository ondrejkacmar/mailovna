import Link from "next/link";
import { ArrowRight, CalendarClock, ChartNoAxesColumnIncreasing, Globe, MailPlus, Sparkles, Workflow } from "lucide-react";
import BandThemes from "@/components/marketing/BandThemes";
import EnvelopeSend from "@/components/marketing/EnvelopeSend";
import GridFeatures, { HALF, NARROW, WIDE } from "@/components/marketing/GridFeatures";
import HeadlineTurns from "@/components/marketing/HeadlineTurns";
import SectionAgents from "@/components/marketing/SectionAgents";
import SectionUses from "@/components/marketing/SectionUses";
import SectionVideo from "@/components/marketing/SectionVideo";
import SectionWhy from "@/components/marketing/SectionWhy";
import SliderPrices from "@/components/marketing/SliderPrices";
import StripPrices from "@/components/marketing/StripPrices";
import ScriptJsonLd from "@/components/ScriptJsonLd";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FREE_EMAILS, areFreeEmailsOn } from "@/lib/free-emails";
import { COMPARISONS_PATH } from "@/lib/marketing/comparisons";
import { SUPPORT_EMAIL } from "@/lib/config";
import { QUESTIONS } from "@/lib/marketing/questions";
import { getHomeJsonLd } from "@/lib/marketing/json-ld";
import { IS_OPEN, START, TRY } from "@/lib/marketing/start";
import { PRICES, formatNumber, formatPrice, getYearlyMonth } from "@/lib/marketing/prices";
import { cn } from "@/lib/utils";

const FROM = formatPrice(Math.round(getYearlyMonth(PRICES[0])));

export const metadata = {
	title: { absolute: "Rozesílání newsletterů snadno a rychle · Mailovna" },
	description: `Česká služba na newslettery a emailing pro tvůrce, malé podniky a spolky. ${formatNumber(PRICES[0].emails)} e-mailů měsíčně za ${FROM} při roční platbě.${areFreeEmailsOn() ? ` ${FREE_EMAILS.emails} e-mailů zdarma na vyzkoušení.` : ""}`,
	alternates: { canonical: "/" },
};

const ABILITIES = [
	{ label: "Automatizace", icon: Workflow },
	{ label: "Plánování", icon: CalendarClock },
	{ label: "Statistiky", icon: ChartNoAxesColumnIncreasing },
	{ label: "Web a archiv", icon: Globe },
	{ label: "Formuláře", icon: MailPlus },
	{ label: "AI asistenti", icon: Sparkles },
];

// In rows of six columns. The themes have a band of their own.
const TILES = [
	["editor", WIDE],
	["schedule", NARROW],
	["phone", NARROW],
	["stats", WIDE],
	["website", HALF],
	["signup", HALF],
	["automation", WIDE],
	["contact", NARROW],
	["import", NARROW],
	["delivery", NARROW],
	["domain", NARROW],
];

const HEADING = "font-display text-4xl leading-[1.08] font-[420] tracking-[-0.02em] text-balance sm:text-5xl";
const WIDTH = "mx-auto w-full max-w-(--site-width) px-4 sm:px-6 lg:px-8";

export default function LandingPage() {
	return (
		<main>
			<ScriptJsonLd data={getHomeJsonLd(metadata.description)} />
			<section className="relative">
				<div
					aria-hidden="true"
					className="absolute inset-x-0 top-0 h-96 bg-[radial-gradient(circle_at_1px_1px,color-mix(in_oklab,var(--foreground)_14%,transparent)_1px,transparent_0)] mask-[radial-gradient(ellipse_50%_70%_at_50%_0%,#000,transparent)] bg-size-[24px_24px]"
				/>
				<div className={cn(WIDTH, "relative flex flex-col items-center pt-14 text-center sm:pt-20")}>
					<HeadlineTurns />
					<p style={{ "--stagger": 1 }} className="mt-6 max-w-xl animate-enter text-lg leading-8 text-balance text-muted-foreground">
						Česká služba na newslettery a emailing pro tvůrce, malé podniky a spolky. {formatNumber(PRICES[0].emails)}&nbsp;e&#8209;mailů měsíčně <span className="whitespace-nowrap">za {FROM}</span> při roční platbě.
					</p>
					<div style={{ "--stagger": 2 }} className="animate-enter">
						<Start />
						{areFreeEmailsOn() && <p className="mt-3 text-sm text-muted-foreground">{FREE_EMAILS.emails} e-mailů zdarma na vyzkoušení, bez karty</p>}
					</div>
					<ul aria-label="Co Mailovna umí" style={{ "--stagger": 3 }} className="mt-9 flex max-w-xs animate-enter flex-wrap justify-center gap-x-5 gap-y-3 text-sm font-medium sm:max-w-none sm:gap-x-7">
						{ABILITIES.map(({ label, icon: Icon }) => (
							<li key={label} className="flex items-center gap-2 whitespace-nowrap">
								<Icon aria-hidden="true" className="size-4 text-muted-foreground" />
								{label}
							</li>
						))}
					</ul>
				</div>
				<div style={{ "--stagger": 4 }} className="mx-auto mt-12 w-full max-w-[1088px] animate-enter px-4 sm:mt-14 sm:px-6">
					<SectionVideo />
				</div>
				<div className="mx-auto mt-16 w-full max-w-[1088px] px-4 sm:mt-20 sm:px-6">
					<StripPrices />
				</div>
			</section>

			<SectionUses headingClassName={HEADING} />

			<section id="funkce" className={cn(WIDTH, "scroll-mt-14 pt-28 sm:pt-36")}>
				<h2 className={cn(HEADING, "mx-auto max-w-xl text-center")}>Všechno, co k emailingu potřebujete</h2>
				<div className="mt-10 sm:mt-14">
					<GridFeatures tiles={TILES} />
				</div>
			</section>

			<BandThemes headingClassName={HEADING} />

			<SectionAgents headingClassName={HEADING} />

			<SectionWhy />

			<section id="cenik" className={cn(WIDTH, "scroll-mt-14 pt-28 sm:pt-36")}>
				<div className="mx-auto max-w-2xl text-center">
					<h2 className={HEADING}>Všechny funkce v každém tarifu</h2>
					<p className="mt-4 text-muted-foreground">Vyberte podle toho, kolik e&#8209;mailů pošlete za měsíc.</p>
				</div>
				<div className="mx-auto mt-10 max-w-6xl">
					<SliderPrices waitlist={IS_OPEN ? null : START} />
				</div>
				<p className="mt-1.5 text-center text-[13px] text-balance text-muted-foreground">
					Pro spolky a&nbsp;neziskové organizace máme slevu. Napište nám na{" "}
					<a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium whitespace-nowrap text-foreground underline underline-offset-4">{SUPPORT_EMAIL}</a>
				</p>
				<p className="mt-8 text-center text-sm font-medium">
					<Link href={COMPARISONS_PATH} className="group/link inline-flex items-center gap-1.5 rounded-sm">
						Srovnat ceny s jinými službami
						<ArrowRight aria-hidden="true" className="size-4 text-muted-foreground transition-[translate] duration-150 group-hover/link:translate-x-0.5" />
					</Link>
				</p>
			</section>

			<section id="otazky" className={cn(WIDTH, "grid scroll-mt-14 gap-x-12 gap-y-8 pt-28 sm:pt-36 lg:grid-cols-[2fr_3fr]")}>
				<h2 className={cn(HEADING, "lg:sticky lg:top-24 lg:self-start")}>Časté otázky</h2>
				<Accordion type="single" collapsible className="border-y">
					{QUESTIONS.map(([question, answer]) => (
						<AccordionItem key={question} value={question}>
							<AccordionTrigger className="py-5 text-base">{question}</AccordionTrigger>
							<AccordionContent className="pr-8 text-[15px] leading-7 text-muted-foreground">{answer}</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			</section>

			<section className={cn(WIDTH, "flex flex-col items-center overflow-hidden py-28 text-center sm:py-36")}>
				<EnvelopeSend />
				<h2 className={cn(HEADING, "mt-6")}>Pošlete svůj první newsletter</h2>
				<p className="mt-4 text-muted-foreground">
					{areFreeEmailsOn() ? <>{FREE_EMAILS.emails} e&#8209;mailů máte zdarma, bez karty. Tarif vyberete, až jich budete chtít posílat víc.</> : "Připravíte ho bez placení. Tarif vyberete, až budete chtít odesílat."}
				</p>
				<div className="flex flex-wrap items-center justify-center gap-x-3">
					<Start />
					<Button asChild variant="ghost" size="lg" className="mt-8 h-12 px-5 text-base">
						<a href="#cenik">Ceník</a>
					</Button>
				</div>
			</section>
		</main>
	);
}

function Start() {
	return (
		<Button asChild size="lg" className="mt-8 h-12 px-6 text-base has-data-[icon=inline-end]:pr-5">
			<Link href={TRY.href}>
				{TRY.label}
				<ArrowRight data-icon="inline-end" />
			</Link>
		</Button>
	);
}
