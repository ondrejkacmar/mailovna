import Link from "next/link";
import PriceCells from "@/components/marketing/PriceCells";
import { COMPARISONS_PATH } from "@/lib/marketing/comparisons";
import { COMPARED_AT, COMPARED_SIZES, HEADLINE_SIZE, RIVALS, formatNetPrice, formatNumber, getComparedPlan, getSaving, getYearlyMonth } from "@/lib/marketing/prices";

const plan = getComparedPlan(HEADLINE_SIZE);
const contacts = formatNumber(COMPARED_SIZES[HEADLINE_SIZE]);
const savings = RIVALS.map((rival) => getSaving(rival));
const SERVICES = [
	{
		name: "Mailovna",
		price: Math.round(getYearlyMonth(plan)),
		note: "konečná cena",
		wideNote: <>o&nbsp;{Math.min(...savings)} až {Math.max(...savings)}&nbsp;% levněji<br />než ostatní</>,
		isOurs: true,
	},
	...RIVALS.map((rival) => ({ name: rival.name, price: rival.prices[HEADLINE_SIZE], note: formatNetPrice(rival) })).sort((a, b) => a.price - b.price),
];

// What a month costs here and at the services people know, cheapest first. TablePrices has every list size.
export default function StripPrices() {
	return (
		<div>
			<h2 className="text-center text-muted-foreground">Kolik zaplatíte měsíčně za {contacts} kontaktů</h2>
			<PriceCells services={SERVICES} />
			<p className="mx-auto mt-5 max-w-3xl text-center text-xs leading-5 text-pretty text-muted-foreground">
				Při roční platbě a s&nbsp;DPH, z veřejných ceníků k {COMPARED_AT}, u&nbsp;Ecomailu za tarif Profi. Mailchimp má tarif Essentials jen s&nbsp;měsíční platbou a&nbsp;v&nbsp;eurech, přepočet je kurzem ČNB. My nejsme plátci DPH, k&nbsp;naší ceně se nic nepřičítá. U&nbsp;Mailovny je v ceně {formatNumber(plan.emails)} e&#8209;mailů měsíčně. Ecomail, Emailkampane.cz a&nbsp;Mailchimp jich dovolí poslat víc. Služby se liší i funkcemi.{" "}
				<Link href={COMPARISONS_PATH} className="font-medium whitespace-nowrap text-foreground underline decoration-border underline-offset-4">
					Celé srovnání
				</Link>
			</p>
		</div>
	);
}
