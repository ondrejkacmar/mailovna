import IconBrand from "@/components/IconBrand";
import IconRival from "@/components/marketing/IconRival";
import IconTurn from "@/components/marketing/IconTurn";
import { HOME_RIVALS } from "@/lib/marketing/prices";
import styles from "./headline-turns.module.css";

const ICON = "size-[0.78em]";

// Tiles over each other's edge, that spread as their turn comes.
const Icons = ({ children }) => <span className={styles.icons}>{children}</span>;

// The homepage's headline: its second line takes turns, each drawn over with a highlighter and with its own moving
// symbol. Every turn fits one line on a phone, so nothing under it moves. Screen readers get it all in one sentence.
// "Cheaper" holds for every service in HOME_RIVALS, at every size compared. Its lines are whole pixels high, so the video
// under it lands on whole ones too and stays sharp.
const TURNS = [
	<span key="easy">
		<span className={styles.marked}>snadno a rychle</span>
		<Icons><IconTurn name="send" className={ICON} /></Icons>
	</span>,
	<span key="cheaper" className={styles.long}>
		<span className={styles.marked}>levněji</span> než konkurence
		<Icons>{HOME_RIVALS.map((rival) => <IconRival key={rival.name} name={rival.name} className={ICON} />)}</Icons>
	</span>,
	<span key="automatic">
		<span className={styles.marked}>automaticky</span>
		<Icons><IconTurn name="automation" className={ICON} /></Icons>
	</span>,
	<span key="assistant">
		s <span className={styles.marked}>AI asistentem</span>
		<Icons>{["chatgpt", "claude"].map((brand) => <IconBrand key={brand} brand={brand} className={ICON} />)}<IconTurn name="grok" className={ICON} /></Icons>
	</span>,
	<span key="results">
		a <span className={styles.marked}>sledujte výsledky</span>
		<Icons><IconTurn name="results" className={ICON} /></Icons>
	</span>,
];

export default function HeadlineTurns() {
	return (
		<h1 className="font-display text-[min(2.4rem,10.2vw)] leading-[round(1.08em,1px)] font-[520] tracking-[-0.035em] animate-enter sm:text-5xl lg:text-[3.6rem] xl:text-[4rem]">
			Rozesílejte newsletter
			<span className="sr-only"> snadno a rychle, levněji než konkurence, automaticky, s AI asistentem a sledujte výsledky</span>
			<span aria-hidden="true" className={styles.turns}>
				{TURNS.map((turn, index) => (
					<span key={turn.key} style={{ "--turn": index }} className={styles.turn}>
						{turn}
					</span>
				))}
			</span>
		</h1>
	);
}
