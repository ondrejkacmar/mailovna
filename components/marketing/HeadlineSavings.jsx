import IconRival from "@/components/marketing/IconRival";
import { RIVALS, getSaving } from "@/lib/marketing/prices";
import styles from "./headline-savings.module.css";

const COMPARED = RIVALS.filter((rival) => rival.isInHeadline).map((rival) => ({ name: rival.name, saving: `o\u00a0${getSaving(rival)}\u00a0% levněji` }));

// The landing page's headline. What it's compared with takes turns; screen readers get it all in one sentence.
// Its lines are whole pixels high, so the pictures under it land on whole ones too and stay sharp.
export default function HeadlineSavings() {
	return (
		<h1 className="font-display text-[min(2.1rem,10.4vw)] leading-[round(1.05em,1px)] font-[520] tracking-[-0.035em] animate-enter sm:text-5xl lg:text-[3.6rem] xl:text-[4rem]">
			Rozesílejte newsletter
			<span className="sr-only"> {COMPARED.map(({ name, saving }) => `${saving} než ${name}`).join(", ")}</span>
			<span aria-hidden="true" className={styles.turns}>
				{COMPARED.map(({ name, saving }, turn) => (
					<span key={name} style={{ "--turn": turn }} className={styles.turn}>
						<span className="block whitespace-nowrap md:inline">
							<span className={styles.marked}>{saving}</span>
						</span>{" "}
						<span className="whitespace-nowrap">
							než <IconRival name={name} className="size-[0.78em] align-[calc(0.5cap-0.39em)] drop-shadow-[0_0.04em_0.08em_rgb(0_0_0/0.18)]" /> {name}
						</span>
					</span>
				))}
			</span>
		</h1>
	);
}
