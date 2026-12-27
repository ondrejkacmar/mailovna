import Link from "next/link";
import { ArrowRight } from "lucide-react";
import EnvelopeSend from "@/components/marketing/EnvelopeSend";
import ScriptJsonLd from "@/components/ScriptJsonLd";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { FREE_EMAILS, areFreeEmailsOn } from "@/lib/free-emails";
import { TRY } from "@/lib/marketing/start";
import { cn } from "@/lib/utils";

// What the pages people find by search share (lib/marketing/pages.js), in the homepage's look.
export const HEADING = "font-display text-4xl leading-[1.08] font-[420] tracking-[-0.02em] text-balance sm:text-5xl";
export const TITLE = "font-display text-[min(2.7rem,11vw)] leading-[1.05] font-[420] tracking-[-0.025em] text-balance sm:text-6xl";
export const WIDTH = "mx-auto w-full max-w-(--site-width) px-4 sm:px-6 lg:px-8";
export const LINK = "font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground";

export function ButtonTry() {
	return (
		<Button asChild size="lg" className="h-12 px-6 text-base has-data-[icon=inline-end]:pr-5">
			<Link href={TRY.href}>
				{TRY.label}
				<ArrowRight data-icon="inline-end" />
			</Link>
		</Button>
	);
}

export function SectionQuestions({ questions }) {
	return (
		<section id="otazky" className={cn(WIDTH, "grid scroll-mt-14 gap-x-12 gap-y-8 pt-28 sm:pt-36 lg:grid-cols-[2fr_3fr]")}>
			<ScriptJsonLd
				data={{
					"@context": "https://schema.org",
					"@type": "FAQPage",
					mainEntity: questions.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
				}}
			/>
			<h2 className={cn(HEADING, "lg:sticky lg:top-24 lg:self-start")}>Časté otázky</h2>
			<Accordion type="single" collapsible className="border-y">
				{questions.map(([question, answer]) => (
					<AccordionItem key={question} value={question}>
						<AccordionTrigger className="py-5 text-base">{question}</AccordionTrigger>
						<AccordionContent className="pr-8 text-[15px] leading-7 text-muted-foreground">{answer}</AccordionContent>
					</AccordionItem>
				))}
			</Accordion>
		</section>
	);
}

export function SectionStart({ heading, children }) {
	return (
		<section className={cn(WIDTH, "flex flex-col items-center overflow-hidden py-28 text-center sm:py-36")}>
			<EnvelopeSend />
			<h2 className={cn(HEADING, "mt-6")}>{heading}</h2>
			<p className="mt-4 text-muted-foreground">
				{areFreeEmailsOn() ? <>{FREE_EMAILS.emails} e&#8209;mailů máte zdarma, bez karty. Tarif vyberete, až jich budete chtít posílat víc.</> : "Připravíte ho bez placení. Tarif vyberete, až budete chtít odesílat."}
			</p>
			<div className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
				<ButtonTry />
				<Button asChild variant="ghost" size="lg" className="h-12 px-5 text-base">
					<Link href="/#cenik">Ceník</Link>
				</Button>
			</div>
			{children}
		</section>
	);
}
