import { LogoPlate } from "@/components/marketing/IconRival";
import { COMPARED_AT, COMPARED_SIZES, HEADLINE_SIZE, formatNetPrice, formatNumber, formatPrice, getComparedPlan, getYearlyMonth } from "@/lib/marketing/prices";

// The two prices of a comparison side by side, for a list of HEADLINE_SIZE.
export default function PriceSplit({ rival }) {
	const plan = getComparedPlan(HEADLINE_SIZE);
	return (
		<figure>
			<div className="relative grid grid-cols-2 overflow-hidden rounded-3xl bg-card shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_4px_rgb(0_0_0/0.03),0_24px_48px_-24px_rgb(0_0_0/0.2)] dark:shadow-border">
				<Side name="Mailovna" price={Math.round(getYearlyMonth(plan))} note={`Tarif ${plan.name}, konečná cena`} className="bg-foreground text-background" />
				<Side name={rival.name} price={rival.prices[HEADLINE_SIZE]} note={`S DPH, v ceníku ${formatNetPrice(rival)}`} />
			</div>
			<figcaption className="mt-4 text-center text-xs leading-5 text-balance text-muted-foreground">
				{formatNumber(COMPARED_SIZES[HEADLINE_SIZE])} kontaktů, cena za měsíc {rival.isMonthly ? `při roční platbě, u služby ${rival.name} při měsíční` : "při roční platbě"}.{" "}
				<a href={rival.href} target="_blank" rel="nofollow noopener" className="underline underline-offset-4 hover:text-foreground">
					Ceník služby {rival.name}
				</a>{" "}
				k {COMPARED_AT}
			</figcaption>
		</figure>
	);
}

function Side({ name, price, note, className = "" }) {
	return (
		<div className={`flex min-w-0 flex-col p-4 min-[360px]:p-5 sm:p-8 ${className}`}>
			<LogoPlate name={name} className="max-sm:flex-col max-sm:items-start" />
			<p className="mt-8 font-display text-[min(2.6rem,11vw)] leading-none tracking-[-0.03em] whitespace-nowrap tabular-nums sm:text-6xl">{formatPrice(price)}</p>
			<p className="mt-3 text-sm opacity-70">měsíčně</p>
			<p className="mt-6 text-xs opacity-70">{note}</p>
		</div>
	);
}
