"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import NumberTicker from "@/components/marketing/tiles/NumberTicker";
import { COMPARISONS_PATH } from "@/lib/marketing/comparisons";
import { COMPARED_SIZES, PRICES, HOME_RIVALS, YEARLY_MONTHS_PAID, formatNumber, formatPrice, getComparedPlan, getYearlyMonth } from "@/lib/marketing/prices";
import { getCheckoutPath } from "@/lib/plans";
import { cn } from "@/lib/utils";

const INCLUDED = ["Kampaně", "Plánování", "Automatizace", "Segmenty", "Web a archiv", "Vlastní doména", "Formuláře", "Uvítací e-maily", "Import kontaktů", "Statistiky", "AI asistenti a API", "Dvojité potvrzení"];
const PERIODS = [
	{ value: "month", label: "Měsíčně" },
	{ value: "year", label: "Ročně", note: `${12 - YEARLY_MONTHS_PAID} měsíce zdarma` },
];

// In % of the width, as in the app's own slider (components/SliderPricing.jsx), which this one follows: that one is
// the dashboard's. Its button leads to Checkout, through sign-in for a visitor.
const BAR_GAP = 4;
const LAST = PRICES.length - 1;
const BAR_WIDTH = (100 - LAST * BAR_GAP) / PRICES.length;
const STEP = BAR_WIDTH + BAR_GAP;
const formatHundreds = (value) => formatNumber(Math.round(value / 100) * 100);
const formatWhole = (value) => formatPrice(Math.round(value));
const getBarHeight = (plan) => Math.max(Math.sqrt(plan.price / PRICES[LAST].price), 0.28) * 100;

// What a list that fits the plan costs elsewhere, from the cheapest to the dearest.
function getElsewhere(plan) {
	const size = COMPARED_SIZES.findIndex((_, index) => getComparedPlan(index) === plan);
	if (size === -1) return null;
	const prices = HOME_RIVALS.map((rival) => rival.prices[size]);
	return { from: Math.min(...prices), to: Math.max(...prices) };
}

// waitlist: where the button leads while nobody can sign up (lib/marketing/start.js), which only the server knows.
export default function SliderPrices({ waitlist }) {
	const id = useId();
	const [index, setIndex] = useState(0);
	const [period, setPeriod] = useState("year");
	const isYearly = period === "year";
	const plan = PRICES[index];
	const getMonthly = (stop) => (isYearly ? Math.round(getYearlyMonth(stop)) : stop.price);
	const elsewhere = isYearly ? getElsewhere(plan) : null;

	return (
		<div>
			<div className="grid overflow-hidden rounded-3xl bg-card shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_4px_rgb(0_0_0/0.03),0_24px_48px_-24px_rgb(0_0_0/0.16)] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] dark:shadow-border">
				<div className="@container flex flex-col p-6 sm:p-9">
					<div className="flex flex-col-reverse items-start gap-8 @sm:flex-row @sm:flex-wrap @sm:items-center @sm:justify-between @sm:gap-4">
						<label htmlFor={`${id}-emails`} className="text-sm font-medium">
							E-mailů měsíčně
						</label>
						<fieldset className="inline-flex items-center gap-1 rounded-xl bg-muted/70 p-1">
							<legend className="sr-only">Platba</legend>
							{PERIODS.map(({ value, label, note }) => (
								<label
									key={value}
									className="flex h-8 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-[color,background-color,box-shadow] duration-150 select-none hover:text-foreground has-checked:bg-background has-checked:text-foreground has-checked:shadow-border has-focus-visible:ring-3 has-focus-visible:ring-ring/50 dark:has-checked:bg-muted"
								>
									<input type="radio" name={`${id}-period`} value={value} checked={period === value} onChange={() => setPeriod(value)} className="sr-only" />
									{label}
									{note && <span className="text-xs font-normal text-emerald-700 dark:text-emerald-400">{note}</span>}
								</label>
							))}
						</fieldset>
					</div>

					<p className="mt-3 font-display text-6xl leading-none font-[440] tracking-[-0.03em] tabular-nums @sm:mt-8 sm:text-7xl">
						<NumberTicker value={plan.emails} format={formatHundreds} />
					</p>
					<p className="mt-3 text-sm text-muted-foreground tabular-nums">
						Až pro <span className="font-medium text-foreground">{formatNumber(plan.subscribers)}</span> odběratelů
					</p>

					<div className="mt-auto pt-8">
						<div aria-hidden="true" className="relative h-32 sm:h-36">
							{PRICES.map((stop, stopIndex) => (
								<button
									key={stop.id}
									type="button"
									tabIndex={-1}
									onClick={() => setIndex(stopIndex)}
									style={{ left: `${stopIndex * STEP}%`, width: `${BAR_WIDTH}%`, height: `${getBarHeight(stop)}%` }}
									className={cn(
										"absolute bottom-0 flex cursor-pointer justify-center rounded-t-xl pt-2 text-xs font-semibold tabular-nums transition-colors duration-200",
										stopIndex === index ? "bg-foreground text-background" : "bg-foreground/[0.07] text-muted-foreground hover:bg-foreground/[0.12]"
									)}
								>
									{formatPrice(getMonthly(stop))}
								</button>
							))}
						</div>
						<input
							id={`${id}-emails`}
							type="range"
							min={0}
							max={LAST}
							step={1}
							value={index}
							onChange={(event) => setIndex(Number(event.target.value))}
							aria-valuetext={`${formatNumber(plan.emails)} e-mailů měsíčně, tarif ${plan.name}`}
							style={{ "--ratio": index / LAST, marginLeft: `calc(${BAR_WIDTH / 2}% - 0.875rem)`, width: `calc(${100 - BAR_WIDTH}% + 1.75rem)` }}
							className="slider-plans mt-3"
						/>
						<div className="relative mt-2 h-8">
							{PRICES.map((stop, stopIndex) => (
								<button
									key={stop.id}
									type="button"
									tabIndex={-1}
									aria-label={`${formatNumber(stop.emails)} e-mailů měsíčně`}
									onClick={() => setIndex(stopIndex)}
									style={{ left: `${BAR_WIDTH / 2 + stopIndex * STEP}%` }}
									className={cn(
										"absolute top-0 flex h-8 -translate-x-1/2 cursor-pointer items-center rounded-md px-1.5 text-xs font-medium whitespace-nowrap tabular-nums transition-colors duration-150",
										stopIndex === index ? "text-foreground" : "text-muted-foreground hover:text-foreground"
									)}
								>
									{formatNumber(stop.emails)}
								</button>
							))}
						</div>
					</div>
				</div>

				<div className="flex flex-col border-t border-border/70 bg-muted/40 p-6 sm:p-9 lg:border-t-0 lg:border-l">
					<div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
						<h3 className="text-sm font-medium text-muted-foreground">{plan.name}</h3>
						<p className="rounded-full bg-foreground/[0.06] px-2.5 py-0.5 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
							{formatPrice(Math.ceil(getMonthly(plan) / (plan.emails / 1_000)))} za 1 000 e&#8209;mailů
						</p>
					</div>
					<p className="mt-3 flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
						<span className="text-5xl font-semibold tracking-tight whitespace-nowrap">
							<NumberTicker value={getMonthly(plan)} format={formatWhole} />
						</span>
						<span className="text-muted-foreground">/měsíc</span>
						{isYearly && (
							<s className="text-sm text-muted-foreground">
								<span className="sr-only">Při platbě po měsících </span>
								{formatPrice(plan.price)}
							</s>
						)}
					</p>
					<p className="mt-1.5 text-sm text-muted-foreground tabular-nums">{isYearly ? `${formatPrice(plan.price * YEARLY_MONTHS_PAID)} jednou ročně` : "Platba každý měsíc"}</p>
					<p className="mt-1 h-5 text-sm text-muted-foreground tabular-nums">
						{elsewhere && (
							<Link href={COMPARISONS_PATH} className="underline decoration-border underline-offset-4 transition-colors duration-150 hover:text-foreground">
								Jinde {formatNumber(elsewhere.from)} až {formatPrice(elsewhere.to)} měsíčně s DPH
							</Link>
						)}
					</p>
					<div className="mt-6 border-t border-border/70 pt-6">
						<p className="text-xs font-medium text-muted-foreground">V každém tarifu máte všechno</p>
						<ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
							{INCLUDED.map((label) => (
								<li key={label} className="flex items-center gap-2">
									<Check aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={2.5} />
									{label}
								</li>
							))}
						</ul>
					</div>
					<div className="mt-auto pt-8">
						{waitlist ? (
							<Button asChild size="lg" className="h-11 w-full text-[15px]">
								<a href={waitlist.href}>{waitlist.label}</a>
							</Button>
						) : (
							<Button asChild size="lg" className="h-11 w-full text-[15px]">
								<Link href={getCheckoutPath(plan.id, period)}>
									Vybrat tarif {plan.name}
									<ArrowRight data-icon="inline-end" />
								</Link>
							</Button>
						)}
					</div>
				</div>
			</div>
			<p className="mt-5 text-center text-[13px] text-balance text-muted-foreground">Tarif zrušíte kdykoli, poběží do konce zaplaceného období. Pro víc než {formatNumber(PRICES[LAST].emails)} e&#8209;mailů měsíčně připravíme cenu na míru.</p>
		</div>
	);
}
