import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LogoPlate } from "@/components/marketing/IconRival";
import TablePrices from "@/components/marketing/TablePrices";
import { Button } from "@/components/ui/button";
import { COMPARISONS, COMPARISONS_PATH } from "@/lib/marketing/comparisons";
import { TRY } from "@/lib/marketing/start";
import { COMPARED_AT, COMPARED_SIZES, HEADLINE_SIZE, formatNumber, formatPrice, getComparedPlan, getYearlyMonth } from "@/lib/marketing/prices";

export const metadata = {
	title: { absolute: "Srovnání newsletterových služeb: Mailovna, Ecomail, SmartEmailing, Mailchimp" },
	description: "Kolik stojí newsletter u Ecomailu, SmartEmailingu, Emailkampane.cz, Mailchimpu a Mailovny a co která služba umí. Ceny z veřejných ceníků.",
	alternates: { canonical: COMPARISONS_PATH },
};

const WIDTH = "mx-auto w-full max-w-(--site-width) px-4 sm:px-6 lg:px-8";
const ours = formatPrice(Math.round(getYearlyMonth(getComparedPlan(HEADLINE_SIZE))));

export default function ComparisonsPage() {
	return (
		<main>
			<section className={`${WIDTH} grid items-start gap-12 pt-16 sm:pt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}>
				<div>
					<h1 className="font-display text-[2.6rem] leading-[1.05] font-[520] tracking-[-0.035em] text-balance sm:text-6xl">Srovnání cen a&nbsp;funkcí</h1>
					<p className="mt-6 max-w-md text-lg leading-8 text-pretty text-muted-foreground">
						Kolik stojí Mailovna, Ecomail, SmartEmailing, Emailkampane.cz a&nbsp;Mailchimp a&nbsp;co která služba umí. Píšeme i&nbsp;to, v&nbsp;čem jsou ostatní lepší.
					</p>
					<Button asChild size="lg" className="mt-8 h-11 px-5 text-[15px]">
						<Link href={TRY.href}>{TRY.label}</Link>
					</Button>
				</div>
				<TablePrices />
			</section>

			<section className={`${WIDTH} py-28 sm:py-36`}>
				<h2 className="max-w-xl font-display text-4xl leading-[1.08] font-[480] tracking-[-0.03em] text-balance sm:text-5xl">Porovnejte jednotlivé služby</h2>
				<ul className="mt-12 grid gap-4 md:grid-cols-2">
					{COMPARISONS.map(({ slug, name, path, summary, rival }) => (
						<li key={slug} className="relative flex flex-col rounded-3xl bg-card p-6 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_4px_rgb(0_0_0/0.03)] transition-shadow duration-150 hover:shadow-[0_0_0_1px_rgb(0_0_0/0.14),0_2px_4px_rgb(0_0_0/0.03)] dark:shadow-border">
							<LogoPlate name={name} />
							<h3 className="mt-6 text-lg font-semibold tracking-tight">Mailovna, nebo {name}?</h3>
							<p className="mt-2 text-[15px] leading-6 text-pretty text-muted-foreground">{summary}</p>
							<p className="mt-auto pt-6 text-sm text-muted-foreground tabular-nums">
								{formatNumber(COMPARED_SIZES[HEADLINE_SIZE])} kontaktů: <span className="font-medium text-foreground">{ours}</span> a <span className="font-medium text-foreground">{formatPrice(rival.prices[HEADLINE_SIZE])}</span> s DPH
							</p>
							<Link href={path} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium after:absolute after:inset-0 after:rounded-3xl">
								Porovnat
								<span className="sr-only"> Mailovnu a {name}</span>
								<ArrowRight aria-hidden="true" className="size-4" />
							</Link>
						</li>
					))}
				</ul>
				<p className="mt-10 max-w-3xl text-xs leading-5 text-pretty text-muted-foreground">
					Názvy a loga patří jejich vlastníkům a jsou tu jen k označení porovnávaných služeb. Mailovna s nimi není nijak spojená. Ceny a funkce pocházejí z webů jednotlivých služeb k {COMPARED_AT} a od té doby se mohly změnit.
				</p>
			</section>
		</main>
	);
}
