import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Minus, X } from "lucide-react";
import { LogoPlate } from "@/components/marketing/IconRival";
import PriceSplit from "@/components/marketing/PriceSplit";
import { Button } from "@/components/ui/button";
import { COMPARISONS, COMPARISONS_PATH, getComparison } from "@/lib/marketing/comparisons";
import { COMPARED_AT, COMPARED_SIZES, formatNumber, formatPrice, getComparedPlan, getYearlyMonth } from "@/lib/marketing/prices";
import { TRY } from "@/lib/marketing/start";
import { cn } from "@/lib/utils";

const WIDTH = "mx-auto w-full max-w-(--site-width) px-4 sm:px-6 lg:px-8";
const HEADING = "font-display text-4xl leading-[1.08] font-[480] tracking-[-0.03em] text-balance sm:text-5xl";
const PANEL = "rounded-3xl bg-card shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_4px_rgb(0_0_0/0.03),0_24px_48px_-24px_rgb(0_0_0/0.16)] dark:shadow-border";

const MOVING = {
	title: "Přecházíte z\u00a0jiné služby?",
	text: "Kontakty si stáhnete jako soubor CSV a nahrajete ho do Mailovny. Rozpozná sloupce i stav odběru, takže odhlášení lidé odhlášení zůstanou.",
	href: "/help/importing-contacts",
	label: "Jak nahrát kontakty",
};

export const dynamicParams = false;
export const generateStaticParams = () => COMPARISONS.map(({ slug }) => ({ sluzba: slug }));

export async function generateMetadata({ params }) {
	const comparison = getComparison((await params).sluzba);
	if (!comparison) return {};
	return {
		title: { absolute: `Mailovna a ${comparison.name}: srovnání cen a funkcí` },
		description: comparison.summary,
		alternates: { canonical: comparison.path },
	};
}

export default async function ComparisonPage({ params }) {
	const comparison = getComparison((await params).sluzba);
	if (!comparison) notFound();
	const { name, summary, choose, rows, notes, rival, moving = MOVING } = comparison;
	const prices = COMPARED_SIZES.map((contacts, size) => {
		const plan = getComparedPlan(size);
		return { contacts, plan, ours: Math.round(getYearlyMonth(plan)), theirs: rival.prices[size] };
	});
	const highest = Math.max(...prices.flatMap(({ ours, theirs }) => [ours, theirs]));

	return (
		<main>
			<section className={cn(WIDTH, "grid items-center gap-12 pt-12 sm:pt-20 lg:grid-cols-2 lg:gap-16")}>
				<div>
					<nav aria-label="Drobečková navigace" className="text-sm text-muted-foreground">
						<Link href={COMPARISONS_PATH} className="underline-offset-4 hover:text-foreground hover:underline">
							Srovnání
						</Link>{" "}
						/ {name}
					</nav>
					<h1 className="mt-6 font-display text-[min(2.6rem,11vw)] leading-[1.05] font-[520] tracking-[-0.035em] text-balance sm:text-6xl">Mailovna, nebo {name}?</h1>
					<p className="mt-6 max-w-lg text-lg leading-8 text-pretty text-muted-foreground">{summary}</p>
					<Button asChild size="lg" className="mt-8 h-11 px-5 text-[15px]">
						<Link href={TRY.href}>{TRY.label}</Link>
					</Button>
				</div>
				<PriceSplit rival={rival} />
			</section>

			<section className={cn(WIDTH, "pt-28 sm:pt-36")}>
				<h2 className={HEADING}>Kterou službu si vybrat</h2>
				<div className="mt-10 grid gap-4 md:grid-cols-2">
					{[
						["Mailovna", choose.ours],
						[name, choose.theirs],
					].map(([service, reasons]) => (
						<div key={service} className={cn(PANEL, "p-6 sm:p-8")}>
							<LogoPlate name={service} />
							<ul className="mt-5 flex flex-col gap-3 text-[15px] leading-6">
								{reasons.map((reason) => (
									<li key={reason} className="flex gap-3">
										<Check aria-hidden="true" className="mt-1 size-4 shrink-0" />
										{reason}
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
			</section>

			<section className={cn(WIDTH, "pt-28 sm:pt-36")}>
				<h2 className={HEADING}>Srovnání funkcí</h2>
				<div className={cn(PANEL, "mt-10 overflow-hidden")}>
					<table className="w-full table-fixed text-left text-sm sm:text-[15px]">
						<caption className="sr-only">Funkce Mailovny a služby {name}</caption>
						<thead className="hidden border-b border-border/70 sm:table-header-group">
							<tr>
								<th scope="col" className="px-8 py-5 font-normal text-muted-foreground">
									Funkce
								</th>
								{["Mailovna", name].map((service) => (
									<th key={service} scope="col" className="px-4 py-5">
										<LogoPlate name={service} />
									</th>
								))}
							</tr>
						</thead>
						<tbody className="divide-y divide-border/70">
							{rows.map(([feature, ours, theirs]) => (
								<tr key={feature} className="grid grid-cols-2 gap-x-4 px-5 py-4 align-top sm:table-row">
									<th scope="row" className="col-span-2 pb-2 font-medium sm:px-8 sm:py-4">
										{feature}
									</th>
									<Cell service="Mailovna" {...ours} />
									<Cell service={name} {...theirs} />
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>

			<section className={cn(WIDTH, "grid gap-10 pt-28 sm:pt-36 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16")}>
				<div>
					<h2 className={HEADING}>Měsíční cena</h2>
					<p className="mt-5 leading-7 text-pretty text-muted-foreground">Nejlevnější placený tarif, do kterého se seznam vejde, včetně DPH a {rival.isMonthly ? `při roční platbě. ${name} při měsíční, jinou u tohoto tarifu nemá` : "při roční platbě"}.</p>
				</div>
				<div>
					<table className="w-full table-fixed text-left tabular-nums">
						<caption className="sr-only">Měsíční cena podle počtu kontaktů</caption>
						<thead className="border-b border-foreground text-sm">
							<tr>
								{["Kontakty", "Mailovna", name].map((label) => (
									<th key={label} scope="col" className="pr-4 pb-3 font-medium last:pr-0 max-[359px]:text-xs">
										{label}
									</th>
								))}
							</tr>
						</thead>
						<tbody className="divide-y divide-border/70">
							{prices.map(({ contacts, plan, ours, theirs }) => (
								<tr key={contacts} className="align-top">
									<th scope="row" className="py-5 pr-4 font-display text-xl font-normal sm:text-2xl">
										{formatNumber(contacts)}
									</th>
									<Price price={ours} highest={highest} note={`Tarif ${plan.name}`} isOurs />
									<Price price={theirs} highest={highest} note={`O ${formatPrice(theirs - ours)} víc`} />
								</tr>
							))}
						</tbody>
					</table>
					<ul className="mt-6 flex flex-col gap-2 border-t border-border/70 pt-5 text-xs leading-5 text-pretty text-muted-foreground">
						{notes.map((note) => (
							<li key={note}>{note}</li>
						))}
						<li>
							{name} uvádí ceny bez DPH, tady jsou i s DPH 21&nbsp;%, kterou k nim zaplatíte. Kdo je plátce, může si ji odečíst. Mailovna není plátcem DPH, její cena je konečná. Zdroj:{" "}
							<a href={rival.href} target="_blank" rel="nofollow noopener" className="underline underline-offset-4 hover:text-foreground">
								ceník služby
							</a>{" "}
							k {COMPARED_AT}.
						</li>
					</ul>
				</div>
			</section>

			<section className={cn(WIDTH, "py-28 sm:py-36")}>
				<div className={cn(PANEL, "p-7 sm:p-12")}>
					<h2 className={HEADING}>{moving.title}</h2>
					<p className="mt-4 max-w-xl leading-7 text-pretty text-muted-foreground">
						{moving.text}
					</p>
					<div className="mt-7 flex flex-wrap gap-3">
						<Button asChild size="lg" className="h-11 px-5 text-[15px]">
							<Link href={TRY.href}>{TRY.label}</Link>
						</Button>
						<Button asChild size="lg" variant="outline" className="h-11 px-5 text-[15px]">
							<Link href={moving.href}>{moving.label}</Link>
						</Button>
					</div>
				</div>
				<p className="mt-12 text-sm">
					<span className="text-muted-foreground">Další srovnání: </span>
					{COMPARISONS.filter((other) => other !== comparison).map((other, index) => (
						<span key={other.slug}>
							{index > 0 && ", "}
							<Link href={other.path} className="font-medium underline decoration-border underline-offset-4 hover:decoration-foreground">
								{other.name}
							</Link>
						</span>
					))}
				</p>
				<p className="mt-6 max-w-3xl text-xs leading-5 text-pretty text-muted-foreground">
					Název a logo {name} patří vlastníkovi a jsou tu jen k označení porovnávané služby. Mailovna s ní není nijak spojená. Ceny a funkce pocházejí z jejího webu k {COMPARED_AT} a od té doby se mohly změnit.
				</p>
			</section>
		</main>
	);
}

function Cell({ service, has, text }) {
	const Icon = has ? Check : has === false ? X : Minus;
	return (
		<td className="sm:px-4 sm:py-4">
			<span className="block pb-1 text-xs text-muted-foreground sm:hidden">{service}</span>
			<span className={cn("flex gap-2.5", has === false && "text-muted-foreground")}>
				<Icon aria-hidden="true" className={cn("mt-1 size-4 shrink-0", has ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")} />
				{text}
			</span>
		</td>
	);
}

function Price({ price, highest, note, isOurs }) {
	return (
		<td className="py-5 pr-4">
			<span className="text-lg font-semibold tracking-tight whitespace-nowrap">{formatPrice(price)}</span>
			<span aria-hidden="true" className="mt-2 block h-1.5 rounded-full bg-muted">
				<span style={{ width: `${(price / highest) * 100}%` }} className={cn("block h-full rounded-full", isOurs ? "bg-foreground" : "bg-foreground/30")} />
			</span>
			<span className="mt-2 block text-xs text-muted-foreground">{note}</span>
		</td>
	);
}
