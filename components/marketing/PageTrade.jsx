import Image from "next/image";
import Link from "next/link";
import BannerPrice from "@/components/marketing/BannerPrice";
import LettersTrade from "@/components/marketing/LettersTrade";
import { ButtonTry, HEADING, LINK, SectionQuestions, SectionStart, TITLE, WIDTH } from "@/components/marketing/PartsSearch";
import { FREE_EMAILS, areFreeEmailsOn } from "@/lib/free-emails";
import { getHelpHref } from "@/lib/help";
import { TRADES } from "@/lib/marketing/trades";
import { cn } from "@/lib/utils";

export const getTradeMetadata = ({ title, description, path }) => ({ title: { absolute: title }, description, alternates: { canonical: path } });

// A newsletter for one trade: what to write, where the addresses come from, what Mailovna takes over and what it costs.
export default function PageTrade({ trade }) {
	const others = Object.values(TRADES).filter((other) => other !== trade);
	return (
		<main>
			<section className={cn(WIDTH, "grid grid-cols-1 items-center gap-x-14 gap-y-10 pt-12 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]")}>
				<div>
					<h1 className={TITLE}>{trade.heading}</h1>
					<p className="mt-6 max-w-lg text-lg leading-8 text-pretty text-muted-foreground">{trade.lead}</p>
					<div className="mt-8">
						<ButtonTry />
					</div>
					{areFreeEmailsOn() && <p className="mt-3 text-sm text-muted-foreground">{FREE_EMAILS.emails} e&#8209;mailů zdarma na vyzkoušení, bez karty</p>}
				</div>
				<Image src={trade.photo} alt={trade.photoAlt} priority sizes="(min-width: 64rem) 34rem, 100vw" className="aspect-[16/10] w-full rounded-3xl object-cover shadow-float lg:aspect-[5/4]" />
			</section>

			<section id="emaily" className={cn(WIDTH, "scroll-mt-14 pt-28 sm:pt-36")}>
				<h2 className={HEADING}>{trade.emailsHeading}</h2>
				<p className="mt-4 mb-10 max-w-xl leading-7 text-pretty text-muted-foreground sm:mb-14">{trade.emailsText}</p>
				<LettersTrade sender={trade.sender} emails={trade.emails} />
			</section>

			<section id="adresy" className={cn(WIDTH, "grid scroll-mt-14 gap-x-12 gap-y-10 pt-28 sm:pt-36 lg:grid-cols-[2fr_3fr]")}>
				<h2 className={HEADING}>{trade.guestsHeading}</h2>
				<div>
					<dl className="divide-y divide-border/70 border-y">
						{trade.guests.map(([title, text]) => (
							<div key={title} className="grid gap-x-8 gap-y-1 py-6 sm:grid-cols-[2fr_3fr]">
								<dt className="font-medium">{title}</dt>
								<dd className="text-[15px] leading-7 text-pretty text-muted-foreground">{text}</dd>
							</div>
						))}
					</dl>
					<p className="mt-6 text-[15px] leading-7 text-pretty">{trade.guestsNote}</p>
				</div>
			</section>

			<section id="funkce" className={cn(WIDTH, "scroll-mt-14 pt-28 sm:pt-36")}>
				<h2 className={cn(HEADING, "max-w-2xl")}>{trade.worksHeading}</h2>
				<ul className="mt-10 grid gap-x-12 gap-y-10 sm:mt-14 sm:grid-cols-2">
					{trade.works.map(([title, text, help]) => (
						<li key={title} className="max-w-md">
							<h3 className="text-lg font-semibold tracking-tight">{title}</h3>
							<p className="mt-2 text-[15px] leading-7 text-pretty text-muted-foreground">
								{text}{" "}
								<Link href={getHelpHref(...help)} aria-label={`Jak na to: ${title}`} className={cn(LINK, "whitespace-nowrap")}>
									Jak na to
								</Link>
							</p>
						</li>
					))}
				</ul>
			</section>

			<section id="cena" className={cn(WIDTH, "scroll-mt-14 pt-28 sm:pt-36")}>
				<BannerPrice heading={trade.priceHeading} people="hostů" />
			</section>

			<SectionQuestions questions={trade.questions} />

			<SectionStart heading={trade.closing}>
				<p className="mt-10 text-sm text-muted-foreground">
					Podívejte se také na{" "}
					{others.map(({ path, heading }) => (
						<Link key={path} href={path} className={LINK}>
							{heading[0].toLowerCase() + heading.slice(1)}
						</Link>
					))}
				</p>
			</SectionStart>
		</main>
	);
}
