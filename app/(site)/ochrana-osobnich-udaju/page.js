import PageLegal, { SectionLegal, TableLegal, getLegalMetadata } from "@/components/marketing/PageLegal";
import SwitchMeasuring from "@/components/marketing/SwitchMeasuring";
import { DELETION_GRACE_DAYS } from "@/lib/account-deletion";
import { areFreeEmailsOn } from "@/lib/free-emails";
import { CONSENT_DAYS, COOKIE_SETTINGS_HREF, META_PIXEL_ID, POSTHOG_KEY, isAnalyticsOn } from "@/lib/marketing/analytics";
import { getOperator } from "@/lib/marketing/operator";
import { SENTRY_DSN } from "@/lib/marketing/sentry";

export const metadata = getLegalMetadata({
	title: "Ochrana osobních údajů",
	description: "Jaké údaje Mailovna zpracovává, proč, jak dlouho je má a kdo se k nim dostane.",
	path: "/ochrana-osobnich-udaju",
});

// What the code does with the operator's own customers' data. Their subscribers' data is in /dpa.
export default function PrivacyPage() {
	const { name, email } = getOperator();
	const contact = email ? <a href={`mailto:${email}`}>{email}</a> : "kontaktní e-mail v patičce";

	return (
		<PageLegal title="Ochrana osobních údajů" effectiveFrom={isAnalyticsOn() ? "27. 12. 2026" : undefined} draftNote="Návrh pro zákazníky, který zatím neplatí. Část o zájemcích o registraci platí už teď.">
			<SectionLegal id="controller" title="Kdo za údaje odpovídá">
				<p>
					Správcem je {name ?? "provozovatel Mailovny uvedený v patičce"}. Ve věcech osobních údajů pište na {contact}. Pověřence pro ochranu osobních údajů jsme nejmenovali.
				</p>
			</SectionLegal>

			<SectionLegal id="subscribers" title="Dostáváte newsletter, který někdo posílá přes Mailovnu?">
				<p>
					Správcem vašich údajů je autor newsletteru, ne my. My je zpracováváme podle jeho pokynů. Odhlásíte se odkazem v každém e-mailu. S dalšími žádostmi se obraťte na autora. Když napíšete nám, žádost mu
					předáme.
				</p>
			</SectionLegal>

			<SectionLegal id="waitlist" title="Čekáte na otevření registrace?">
				<p>
					Uložíme váš e-mail, znění souhlasu a čas zápisu. Napíšeme vám, až registraci otevřeme, a občas pošleme novinku z příprav. Děláme to na základě vašeho souhlasu, který můžete kdykoli odvolat:
					odkazem v e-mailu, který vám po zápisu přijde, adresu hned smažete.
				</p>
				<p>
					Adresu smažeme po otevření registrace, jakmile ji už k tomuto účelu nepotřebujeme. Uložená je v databázi ve Frankfurtu a zprávu po zápisu doručuje
					Resend. K údajům máte právo na přístup, opravu, výmaz a přenos a stížnost můžete podat u Úřadu pro ochranu osobních údajů.
				</p>
			</SectionLegal>

			<SectionLegal id="data" title="Jaké údaje zpracováváme">
				<TableLegal
					rows={[
						["Údaje", "Proč", "Právní základ"],
						["E-mail, jméno a fotka, pokud je vyplníte, nastavení účtu, členství v týmech", "Vedení účtu a poskytování služby", "Plnění smlouvy"],
						["Tarif, období, stav plateb, identifikátor u Stripe", "Platby", "Plnění smlouvy"],
						["Doklady", "Účetnictví a daně", "Právní povinnost"],
						...(POSTHOG_KEY
							? [
									["Návštěvy veřejného webu a přihlašovací stránky bez cookies: stránka, odkud jste přišli, zařízení, prohlížeč, jazyk a časové pásmo, kroky k založení účtu a objednávce", "Souhrnná statistika návštěvnosti", "Oprávněný zájem na zlepšování webu"],
									["Totéž s cookies: navíc náhodný identifikátor prohlížeče, opakované návštěvy a přibližná poloha podle IP adresy", "Statistika, která pozná vracejícího se návštěvníka a cestu k objednávce", "Souhlas"],
								]
							: []),
						...(META_PIXEL_ID ? [["Návštěva veřejného webu a založení účtu, identifikátor prohlížeče od společnosti Meta, IP adresa", "Měření a cílení reklamy na Facebooku a Instagramu", "Souhlas"]] : []),
						...(SENTRY_DSN ? [["Hlášení o chybě aplikace: co selhalo, na které stránce, kdy a v jakém prohlížeči. Bez jmen, e-mailů a obsahu", "Oprava chyb", "Oprávněný zájem na funkční a bezpečné službě"]] : []),
						["Přihlášení, IP adresa, země a prohlížeč", "Zabezpečení a upozornění na nové přihlášení", "Oprávněný zájem na bezpečnosti"],
						["Obsah e-mailů, jméno a adresa odesílatele, odpovědi na otázky o newsletteru", "Kontrola, že se služba nezneužívá", "Oprávněný zájem na ochraně příjemců a doručitelnosti"],
						["Důvod zrušení tarifu, pokud ho uvedete", "Zlepšování služby", "Oprávněný zájem"],
						["Jméno, e-mail a údaj o smlouvě při odstoupení nebo reklamaci", "Vyřízení a doložení, že jsme ho provedli", "Právní povinnost"],
						["Adresa a obsah zprávy, kterou nám napíšete", "Odpověď", "Plnění smlouvy nebo oprávněný zájem"],
						["Otisk (hash) e-mailu smazaného účtu a data založení a smazání", "Rozpoznání opakovaného zneužití", "Oprávněný zájem na bezpečnosti"],
						...(areFreeEmailsOn() ? [["Otisk (hash) e-mailu účtu, který využil e-maily zdarma", "Aby je jeden člověk nečerpal opakovaně", "Oprávněný zájem na ochraně před zneužitím"]] : []),
						["Otisk (hash) adresy příjemce, která neexistuje nebo je spamovou pastí", "Aby na ni nikdo z Mailovny znovu nepsal", "Oprávněný zájem na doručitelnosti"],
					]}
				/>
				<p>E-mail je pro založení účtu nutný a bez údajů k platbě nejde koupit tarif. Ostatní údaje poskytujete dobrovolně. Údaje máme od vás, o platbách od Stripe a při přihlášení přes Google od Googlu.</p>
				<p>Údaje o platební kartě zadáváte přímo společnosti Stripe. My je nevidíme.</p>
			</SectionLegal>

			<SectionLegal id="retention" title="Jak dlouho je máme">
				<TableLegal
					rows={[
						["Údaje", "Doba"],
						["Účet a jeho obsah", `Dokud účet nesmažete, potom ještě ${DELETION_GRACE_DAYS} dní pro případ obnovení`],
						["Zálohy", "Nejdéle 30 dní po smazání"],
						["Oznámení v aplikaci", "90 dní"],
						["Doklady", "Po dobu, kterou ukládají účetní a daňové předpisy"],
						["Zprávy, reklamace a odstoupení od smlouvy", "3 roky od vyřízení, tedy po obecnou promlčecí dobu"],
						["Otisk e-mailu smazaného účtu", "Po dobu provozu služby"],
						...(areFreeEmailsOn() ? [["Otisk e-mailu účtu, který využil e-maily zdarma", "Rok od prvního odeslání"]] : []),
						...(POSTHOG_KEY ? [["Statistika návštěvnosti", "Rok"]] : []),
						...(isAnalyticsOn() ? [["Souhlas s cookies nebo jeho odmítnutí", "Souhlas rok, odmítnutí půl roku, uložené jen ve vašem prohlížeči"]] : []),
						...(SENTRY_DSN ? [["Hlášení o chybách aplikace", "Nejdéle 90 dní"]] : []),
						["Otisk neexistující adresy", "180 dní"],
						["Otisk spamové pasti", "Po dobu provozu služby"],
					]}
				/>
			</SectionLegal>

			<SectionLegal id="recipients" title="Kdo se k údajům dostane">
				<TableLegal
					rows={[
						["Dodavatel", "K čemu"],
						["Vercel", "Provoz aplikace, server ve Frankfurtu"],
						["MongoDB Atlas", "Databáze ve Frankfurtu"],
						["Amazon Web Services", "Odesílání newsletterů a ukládání obrázků, Frankfurt"],
						["Resend", "Přihlašovací kódy, oznámení a zprávy zájemcům o registraci, Irsko"],
						["Upstash", "Plánování úloh a ochrana proti zneužití, EU"],
						["Stripe", "Platby"],
						["OpenAI", "Automatická kontrola obsahu e-mailů, USA"],
						...(POSTHOG_KEY ? [["PostHog", "Statistika návštěvnosti webu, data v EU"]] : []),
						...(SENTRY_DSN ? [["Sentry (Functional Software)", "Hlášení o chybách aplikace, data v EU"]] : []),
						...(META_PIXEL_ID ? [["Meta Platforms Ireland", "Měření reklamy, jen s vaším souhlasem s reklamou. Za sběr údajů na webu odpovídáme společně, za další využití Meta sama"]] : []),
						["Google", "Přihlášení přes Google, když ho použijete, a ikony webů v administraci"],
						["Automattic (Gravatar)", "Profilové obrázky v administraci, předává se jen otisk e-mailové adresy"],
					]}
				/>
				<p>Údaje dále předáme účetní nebo úřadům, když to ukládá zákon. Nikomu je neprodáváme.</p>
				<p>
					Některé společnosti sídlí v USA nebo tam mají mateřskou firmu. Předání se opírá o rozhodnutí o přiměřenosti (rámec EU–USA pro ochranu údajů) nebo o standardní smluvní doložky. Kopii záruk vám
					pošleme na vyžádání.
				</p>
			</SectionLegal>

			<SectionLegal id="automated" title="Automatická kontrola">
				<p>
					Obsah e-mailů před odesláním posuzuje automat a může je pozdržet. Odesílání se samo zastaví také tehdy, když je příliš mnoho e-mailů nedoručitelných nebo si na ně příjemci stěžují. O výsledku vám
					dáme vědět, můžete k němu říct své a na požádání ho přezkoumá člověk.
				</p>
			</SectionLegal>

			<SectionLegal id="cookies" title="Cookies">
				{isAnalyticsOn() ? (
					<>
						<p>
							Cookies nutné k přihlášení a k zapamatování nastavení, například zvoleného newsletteru, používáme vždy. Souhlas k nim není potřeba. {META_PIXEL_ID ? "Měřicí a reklamní" : "Měřicí"} cookies uložíme, jen když je
							na liště povolíte.{POSTHOG_KEY && META_PIXEL_ID && " Měření a reklamu můžete povolit každé zvlášť."}
						</p>
						<TableLegal
							rows={[
								["Cookie", "K čemu", "Jak dlouho"],
								["mailovna_consent", "Pamatuje si vaši volbu na liště", `Souhlas ${CONSENT_DAYS.granted} dní, odmítnutí ${CONSENT_DAYS.denied} dní`],
								...(POSTHOG_KEY ? [["ph_…_posthog", "PostHog: pozná, že jste na webu znovu. Totéž si ukládá do úložiště prohlížeče", "Rok, jen se souhlasem s měřením"]] : []),
								["mailovna_measuring", "Pamatuje si, že jste měření v tomto prohlížeči vypnuli", "Rok"],
								...(META_PIXEL_ID
									? [
											["_fbp, _fbc", "Meta: měření a cílení reklamy", "3 měsíce, jen se souhlasem s reklamou"],
											["mailovna_goal", "Předá Metě, že vznikl nový účet", "10 minut, jen se souhlasem s reklamou"],
										]
									: []),
							]}
						/>
						<p>
							Souhlas odvoláte v patičce webu pod odkazem <a href={COOKIE_SETTINGS_HREF}>Nastavení cookies</a>. Cookies, ke kterým souhlas odvoláte, hned smažeme.
						</p>
						{POSTHOG_KEY && (
							<p>
								Bez souhlasu s měřením počítáme návštěvy bez cookies a do prohlížeče kvůli tomu nic neukládáme. PostHog vás v rámci jednoho dne odliší otiskem (hash) z IP adresy, prohlížeče a názvu webu. Klíč k otisku se
								každý den mění a starý se smaže, takže vás druhý den už nepoznáme. Proti tomuto měření můžete podat námitku, nebo ho rovnou vypnout: <SwitchMeasuring />
							</p>
						)}
						<p>
							Neměříme, co děláte v administraci, ani obsah vašich newsletterů. Weby newsletterů mohou používat nástroje, které si zapnul jejich autor, a ten také odpovídá za souhlas.
						</p>
					</>
				) : (
					<p>
						Používáme jen cookies nutné k přihlášení a k zapamatování nastavení, například zvoleného newsletteru. Souhlas k nim není potřeba. Analytické ani reklamní cookies nepoužíváme. Weby newsletterů mohou
						používat nástroje, které si zapnul jejich autor, a ten také odpovídá za souhlas.
					</p>
				)}
			</SectionLegal>

			<SectionLegal id="rights" title="Vaše práva">
				<p>
					Můžete chtít přístup ke svým údajům, jejich opravu, výmaz, omezení zpracování a přenos. Proti zpracování z oprávněného zájmu můžete podat námitku. Souhlas můžete kdykoli odvolat, na dřívější zpracování to nemá vliv. Napište na {contact}, odpovíme do jednoho měsíce.
				</p>
				<p>
					Stížnost můžete podat u <a href="https://uoou.gov.cz">Úřadu pro ochranu osobních údajů</a>, Pplk. Sochora 27, 170 00 Praha 7.
				</p>
			</SectionLegal>

			<SectionLegal id="changes" title="Změny">
				<p>O podstatné změně napíšeme zákazníkům e-mailem předem.</p>
			</SectionLegal>
		</PageLegal>
	);
}
