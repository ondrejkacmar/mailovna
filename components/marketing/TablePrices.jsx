"use client";

import { useId, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import IconRival from "@/components/marketing/IconRival";
import TilePlay, { useStep } from "@/components/marketing/tiles/TilePlay";
import { COMPARED_AT, COMPARED_SIZES, EURO, HEADLINE_SIZE, RIVALS, formatNetPrice, formatNumber, formatPrice, getComparedPlan, getSaving, getYearlyMonth } from "@/lib/marketing/prices";
import { cn } from "@/lib/utils";

// What the same list costs elsewhere, each price linked to the list it was read from.
export default function TablePrices() {
	const id = useId();
	const [size, setSize] = useState(HEADLINE_SIZE);
	const plan = getComparedPlan(size);
	const rows = [
		...RIVALS.map((rival) => ({ ...rival, price: rival.prices[size], saving: getSaving(rival, size), note: [rival.note, formatNetPrice(rival, size)].filter(Boolean).join(", ") })).sort((a, b) => b.price - a.price),
		{ name: "Mailovna", price: Math.round(getYearlyMonth(plan)), note: `${formatNumber(plan.emails)} e‑mailů měsíčně`, isOurs: true },
	];

	return (
		<TilePlay steps={[100]} canReplay={false} className="rounded-3xl bg-card p-6 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_4px_rgb(0_0_0/0.03),0_24px_48px_-24px_rgb(0_0_0/0.16)] sm:p-9 dark:shadow-border">
			<div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
				<h3 className="text-lg font-semibold tracking-tight">Měsíční cena při roční platbě</h3>
				<fieldset className="inline-flex items-center gap-1 rounded-xl bg-muted/70 p-1">
					<legend className="sr-only">Počet kontaktů</legend>
					{COMPARED_SIZES.map((contacts, index) => (
						<label
							key={contacts}
							className="flex h-8 cursor-pointer items-center rounded-lg px-3 text-sm font-medium whitespace-nowrap text-muted-foreground tabular-nums transition-[color,background-color,box-shadow] duration-150 select-none hover:text-foreground has-checked:bg-background has-checked:text-foreground has-checked:shadow-border has-focus-visible:ring-3 has-focus-visible:ring-ring/50 dark:has-checked:bg-muted"
						>
							<input type="radio" name={`${id}-size`} checked={size === index} onChange={() => setSize(index)} className="sr-only" />
							{formatNumber(contacts)}
							<span className={index === COMPARED_SIZES.length - 1 ? "ml-1 hidden sm:inline" : "sr-only"}>kontaktů</span>
						</label>
					))}
				</fieldset>
			</div>
			<ul className="mt-7 flex flex-col gap-6">
				{rows.map((row) => (
					<li key={row.name}>
						<div className="flex items-center justify-between gap-4">
							<p className="flex min-w-0 items-center gap-2.5 text-[15px]">
								<IconRival name={row.name} />
								<span className="min-w-0">
								{row.isOurs ? (
									<span className="font-semibold">{row.name}</span>
								) : (
									<a href={row.href} target="_blank" rel="nofollow noopener" className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline">
										{row.name}
										<ArrowUpRight aria-hidden="true" className="size-3.5 text-muted-foreground" />
									</a>
								)}
								{row.note && <span className="block text-xs text-muted-foreground sm:ml-2 sm:inline">{row.note}</span>}
								</span>
							</p>
							<p className="shrink-0 text-right tabular-nums">
								{!row.isOurs && <span className="mr-3 hidden text-xs text-muted-foreground sm:inline">jsme o {row.saving} % levnější</span>}
								<span className="font-semibold">{formatPrice(row.price)}</span>
							</p>
						</div>
						<Bar share={row.price / rows[0].price} isOurs={row.isOurs} />
					</li>
				))}
			</ul>
			<p className="mt-7 border-t border-border/70 pt-5 text-xs leading-5 text-pretty text-muted-foreground">
				Ceny z veřejných ceníků k {COMPARED_AT}, přepočtené na měsíc při roční platbě, za nejlevnější placený tarif, do kterého se {formatNumber(COMPARED_SIZES[size])} kontaktů vejde. Ostatní služby uvádějí ceny bez DPH, tady jsou i s DPH 21&nbsp;%, kterou k nim zaplatíte. Kdo je plátce, může si ji odečíst. Mailovna není plátcem DPH, její cena je konečná. U Mailovny jde o cenu{" "}
				{formatNumber(plan.emails)} e‑mailů měsíčně. Služby se liší funkcemi, Ecomail počet e‑mailů neomezuje, SmartEmailing limit v ceníku neuvádí, Emailkampane.cz a Mailchimp ho mají vyšší. Zdarma je Ecomail do 200, Mailchimp do 250 a Emailkampane.cz do 500 kontaktů. Mailchimp se u tarifu Essentials platí jen měsíčně, jeho ceník v eurech je přepočítaný kurzem ČNB {EURO.toLocaleString("cs-CZ")}&nbsp;Kč a bez slevy 15&nbsp;% na první rok, kterou dává nad 5&nbsp;000 kontaktů.
			</p>
		</TilePlay>
	);
}

function Bar({ share, isOurs }) {
	const step = useStep();
	return (
		<div aria-hidden="true" className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-muted/60">
			<div
				style={{ translate: `${(step ? share : 0) * 100 - 100}%` }}
				className={cn("h-full rounded-full transition-[translate] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none", isOurs ? "bg-foreground" : "bg-foreground/20")}
			/>
		</div>
	);
}
