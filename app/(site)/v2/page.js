import Link from "next/link";
import { ArrowRight } from "lucide-react";
import GridFeatures from "@/components/marketing/GridFeatures";
import HeadlineSavings from "@/components/marketing/HeadlineSavings";
import SectionAgents from "@/components/marketing/SectionAgents";
import SliderPrices from "@/components/marketing/SliderPrices";
import TabsProduct from "@/components/marketing/TabsProduct";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FREE_EMAILS, areFreeEmailsOn } from "@/lib/free-emails";
import { COMPARISONS_PATH } from "@/lib/marketing/comparisons";
import { DEMO_THEMES } from "@/lib/marketing/demo-themes";
import { QUESTIONS } from "@/lib/marketing/questions";
import { IS_OPEN, START, TRY } from "@/lib/marketing/start";
import { COMPARED_SIZES, HEADLINE_SIZE, PRICES, formatNumber, formatPrice, getYearlyMonth } from "@/lib/marketing/prices";
import { cn } from "@/lib/utils";

// The homepage's previous look, kept at /v2 until the new one (../uvod/page.js) is settled.
const FROM = formatPrice(Math.round(getYearlyMonth(PRICES[0])));

export const metadata = {
	title: { absolute: "Rozesílání newsletterů snadno a rychle · Mailovna" },
	description: `Rozesílání newsletterů pro tvůrce, autory a malé týmy. ${formatNumber(PRICES[0].emails)} e-mailů měsíčně za ${FROM} při roční platbě.`,
	robots: { index: false, follow: false },
};

const HEADING = "font-display text-4xl leading-[1.08] font-[480] tracking-[-0.03em] text-balance sm:text-5xl";
const WIDTH = "mx-auto w-full max-w-(--site-width) px-4 sm:px-6 lg:px-8";

export default function LandingPage() {
	return (
		<main>
			<section className="relative">
				<div
					aria-hidden="true"
					className="absolute inset-x-0 top-0 h-96 bg-[radial-gradient(circle_at_1px_1px,color-mix(in_oklab,var(--foreground)_14%,transparent)_1px,transparent_0)] mask-[radial-gradient(ellipse_50%_70%_at_50%_0%,#000,transparent)] bg-size-[24px_24px]"
				/>
				<div className={cn(WIDTH, "relative flex flex-col items-center pt-16 text-center sm:pt-24")}>
					<HeadlineSavings />
					<p className="mt-6 max-w-xl text-lg leading-8 text-balance text-muted-foreground">
						{formatNumber(PRICES[0].emails)} e&#8209;mailů měsíčně <span className="whitespace-nowrap">za {FROM}</span> při roční platbě. Česká služba na rozesílání newsletterů pro tvůrce, autory a malé týmy.
					</p>
					<Start />
					<Link href={COMPARISONS_PATH} className="mt-5 text-sm text-muted-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:text-foreground">
						Srovnání pro {formatNumber(COMPARED_SIZES[HEADLINE_SIZE])} kontaktů při roční platbě
					</Link>
				</div>
				<div className="mx-auto mt-16 w-full max-w-[1088px] px-4 sm:px-6">
					<TabsProduct themes={DEMO_THEMES} />
				</div>
			</section>

			<section id="funkce" className={cn(WIDTH, "scroll-mt-14 pt-28 sm:pt-36")}>
				<h2 className={cn(HEADING, "mx-auto max-w-2xl text-center")}>Napíšete, odešlete a vidíte výsledky</h2>
				<div className="mt-14">
					<GridFeatures />
				</div>
			</section>

			<SectionAgents />

			<section id="cenik" className={cn(WIDTH, "scroll-mt-14 pt-28 sm:pt-36")}>
				<div className="mx-auto max-w-2xl text-center">
					<h2 className={HEADING}>Všechny funkce v každém tarifu</h2>
					<p className="mt-4 text-muted-foreground">Vyberte podle toho, kolik e&#8209;mailů pošlete za měsíc.</p>
				</div>
				<div className="mx-auto mt-10 max-w-6xl">
					<SliderPrices waitlist={IS_OPEN ? null : START} />
				</div>
				<p className="mt-6 text-center text-sm font-medium">
					<Link href={COMPARISONS_PATH} className="group/link inline-flex items-center gap-1.5 rounded-sm">
						Srovnat ceny s jinými službami
						<ArrowRight aria-hidden="true" className="size-4 text-muted-foreground transition-[translate] duration-150 group-hover/link:translate-x-0.5" />
					</Link>
				</p>
			</section>

			<section id="otazky" className={cn(WIDTH, "scroll-mt-14 pt-28 sm:pt-36")}>
				<h2 className={cn(HEADING, "text-center")}>Časté otázky</h2>
				<Accordion type="single" collapsible className="mx-auto mt-10 max-w-2xl">
					{QUESTIONS.map(([question, answer]) => (
						<AccordionItem key={question} value={question}>
							<AccordionTrigger className="py-5 text-base">{question}</AccordionTrigger>
							<AccordionContent className="pr-8 text-[15px] leading-7 text-muted-foreground">{answer}</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			</section>

			<section className={cn(WIDTH, "flex flex-col items-center py-28 text-center sm:py-36")}>
				<h2 className={HEADING}>Pošlete svůj první newsletter</h2>
				<p className="mt-4 text-muted-foreground">
					{areFreeEmailsOn() ? <>{FREE_EMAILS.emails} e&#8209;mailů máte zdarma, bez karty. Tarif vyberete, až jich budete chtít posílat víc.</> : "Připravíte ho bez placení. Tarif vyberete, až budete chtít odesílat."}
				</p>
				<Start />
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
