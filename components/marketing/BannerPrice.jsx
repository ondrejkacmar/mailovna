import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FREE_EMAILS, areFreeEmailsOn } from "@/lib/free-emails";
import { DNS_PATH } from "@/lib/marketing/pages";
import { PRICES, YEARLY_MONTHS_PAID, formatNumber, formatPrice, getYearlyMonth } from "@/lib/marketing/prices";
import { TRY } from "@/lib/marketing/start";

const [START] = PRICES;

// The price and the way in, split black and white as the comparisons' prices are (PriceSplit).
export default function BannerPrice({ heading, people }) {
	const included = [
		`Až ${formatNumber(START.subscribers)} ${people}`,
		`${formatNumber(START.emails)} e‑mailů za měsíc`,
		"Všechny funkce, nic se nepřiplácí",
	];
	return (
		<div className="grid overflow-hidden rounded-3xl shadow-float md:grid-cols-2">
			<div className="flex flex-col items-start bg-foreground p-7 text-background sm:p-12">
				<h2 className="font-display text-3xl leading-[1.1] font-[420] tracking-[-0.02em] text-balance sm:text-4xl">{heading}</h2>
				<p className="mt-10 font-display text-[min(6rem,24vw)] leading-none font-[420] tracking-[-0.04em] whitespace-nowrap tabular-nums md:mt-auto md:pt-14 md:text-[min(7rem,10vw)]">
					{formatPrice(Math.round(getYearlyMonth(START)))}
				</p>
				<p className="mt-3 text-[15px] leading-6 text-pretty text-background/70">
					měsíčně při roční platbě, {formatPrice(START.price * YEARLY_MONTHS_PAID)} za rok
				</p>
			</div>
			<div className="flex flex-col items-start bg-card p-7 sm:p-12">
				<ul className="flex flex-col gap-4 text-base leading-6 sm:text-lg">
					{included.map((text) => (
						<li key={text} className="flex gap-3">
							<Check aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
							{text}
						</li>
					))}
					<li className="flex gap-3">
						<Check aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
						<span>
							Odesílání z&nbsp;vlastní domény{" "}
							<Link href={DNS_PATH} className="text-[15px] whitespace-nowrap text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground">
								Jak ji nastavit
							</Link>
						</span>
					</li>
				</ul>
				<Button asChild size="lg" className="mt-10 h-14 w-full px-7 text-lg has-data-[icon=inline-end]:pr-6">
					<Link href={TRY.href}>
						{TRY.label}
						<ArrowRight data-icon="inline-end" />
					</Link>
				</Button>
				{areFreeEmailsOn() && <p className="mt-4 w-full text-center text-sm text-muted-foreground">{FREE_EMAILS.emails} e&#8209;mailů zdarma na vyzkoušení, bez karty</p>}
			</div>
		</div>
	);
}
