import Link from "next/link";
import { COMPARISONS_PATH } from "@/lib/marketing/comparisons";
import { COMPARED_SIZES, HEADLINE_SIZE, formatNumber } from "@/lib/marketing/prices";

// What the homepage's comparisons count with, under the footer's logo.
export default function FooterNote() {
	return (
		<p className="max-w-lg text-xs text-pretty text-muted-foreground">
			Ceny a úspory porovnáváme pro {formatNumber(COMPARED_SIZES[HEADLINE_SIZE])} kontaktů při roční platbě.{" "}
			<Link href={COMPARISONS_PATH} className="whitespace-nowrap underline decoration-muted-foreground/40 underline-offset-4 transition-colors duration-150 hover:text-foreground">
				Podívejte se na srovnání
			</Link>
		</p>
	);
}
