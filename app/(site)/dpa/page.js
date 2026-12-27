import Link from "next/link";
import PageLegal, { SectionLegal, TableLegal, getLegalMetadata } from "@/components/marketing/PageLegal";
import { DELETION_GRACE_DAYS } from "@/lib/account-deletion";
import { getOperator } from "@/lib/marketing/operator";

export const metadata = getLegalMetadata({
	title: "Zpracovatelská smlouva",
	description: "Smlouva o zpracování osobních údajů odběratelů podle čl. 28 GDPR mezi zákazníkem a Mailovnou.",
	path: "/dpa",
});

export default function DataProcessingPage() {
	const { name, email } = getOperator();
	const contact = email ? <a href={`mailto:${email}`}>{email}</a> : "kontaktní e-mail v patičce";

	return (
		<PageLegal title="Zpracovatelská smlouva">
			<p>Smlouva o zpracování osobních údajů podle čl. 28 nařízení (EU) 2016/679 (GDPR).</p>
			<ul>
				<li>Správce: zákazník, který má účet v Mailovně</li>
				<li>
					Zpracovatel: {name ?? "provozovatel Mailovny uvedený v patičce"}, {contact}
				</li>
			</ul>
			<p>
				Smlouva je součástí <Link href="/obchodni-podminky">obchodních podmínek</Link> a uzavírá se s nimi. Když se s nimi v otázce osobních údajů odběratelů rozchází, platí tato smlouva.
			</p>

			<SectionLegal id="subject" title="1. Předmět a doba">
				<p>
					1.1 Zpracovatel zpracovává pro správce osobní údaje jeho odběratelů, aby mu mohl poskytovat službu Mailovna. Podrobnosti jsou v <a href="#annex-1">příloze 1</a>.
				</p>
				<p>1.2 Smlouva platí, dokud zpracovatel tyto údaje má.</p>
			</SectionLegal>

			<SectionLegal id="instructions" title="2. Pokyny správce">
				<p>2.1 Zpracovatel zpracovává údaje jen podle doložených pokynů správce. Pokynem je tato smlouva, obchodní podmínky a to, co správce v aplikaci nebo přes API nastaví a spustí.</p>
				<p>2.2 Jiné zpracování je možné, jen když ho ukládá právo EU nebo členského státu. Zpracovatel o něm správce předem informuje, pokud to právo nezakazuje.</p>
				<p>2.3 Když zpracovatel pokládá pokyn za rozporný s předpisy, správce na to hned upozorní a provedení může odložit.</p>
			</SectionLegal>

			<SectionLegal id="controller" title="3. Povinnosti správce">
				<p>3.1 Správce odpovídá za to, že má ke zpracování právní důvod, že odběratele informoval, včetně měření otevření a prokliků, a že souhlas umí doložit.</p>
				<p>3.2 Správce do Mailovny nevkládá zvláštní kategorie údajů podle čl. 9 GDPR, údaje o trestných činech, rodná čísla ani údaje o platebních kartách.</p>
			</SectionLegal>

			<SectionLegal id="processor" title="4. Povinnosti zpracovatele">
				<p>Zpracovatel</p>
				<ul>
					<li>zajistí, že údaje zpracovávají jen lidé vázaní mlčenlivostí,</li>
					<li>
						přijme opatření podle čl. 32 GDPR popsaná v <a href="#annex-2">příloze 2</a>,
					</li>
					<li>
						pomáhá správci s žádostmi odběratelů. Export, opravu, odhlášení a smazání kontaktu má správce přímo v aplikaci. Žádost, která přijde zpracovateli, předá bez zbytečného odkladu správci,
					</li>
					<li>pomáhá správci s povinnostmi podle čl. 32 až 36 GDPR s ohledem na povahu zpracování a informace, které má,</li>
					<li>poskytne správci informace potřebné k doložení, že povinnosti podle čl. 28 plní.</li>
				</ul>
			</SectionLegal>

			<SectionLegal id="subprocessors" title="5. Další zpracovatelé">
				<p>
					5.1 Správce uděluje obecné povolení k zapojení dalších zpracovatelů. Seznam je v <a href="#annex-3">příloze 3</a>.
				</p>
				<p>
					5.2 Zamýšlenou změnu zpracovatel oznámí e-mailem nejméně 30 dní předem. Správce může do té doby vznést námitku. Když se strany nedohodnou, může správce smlouvu ukončit a zpracovatel vrátí poměrnou
					část ceny.
				</p>
				<p>5.3 Zpracovatel uloží dalším zpracovatelům smlouvou stejné povinnosti ochrany údajů a za jejich plnění správci odpovídá.</p>
			</SectionLegal>

			<SectionLegal id="transfers" title="6. Předávání mimo EU">
				<p>
					6.1 Seznamy odběratelů se ukládají v EU. K předání do třetí země může dojít u dalších zpracovatelů z <a href="#annex-3">přílohy 3</a>.
				</p>
				<p>6.2 Předání se opírá o rozhodnutí o přiměřenosti, nebo o standardní smluvní doložky podle rozhodnutí Komise (EU) 2021/914, modul 3 (zpracovatel zpracovateli).</p>
				<p>6.3 Je-li správce usazený mimo EU, použije se pro vrácení údajů správci modul 4 těchto doložek.</p>
			</SectionLegal>

			<SectionLegal id="breaches" title="7. Porušení zabezpečení">
				<p>7.1 Zpracovatel ohlásí správci porušení zabezpečení jeho údajů bez zbytečného odkladu, nejpozději do 48 hodin od chvíle, kdy se o něm dozví.</p>
				<p>7.2 Ohlášení popíše povahu porušení, dotčené údaje, pravděpodobné důsledky a přijatá opatření. Co zpracovatel hned neví, doplní později.</p>
			</SectionLegal>

			<SectionLegal id="audits" title="8. Kontrola">
				<p>8.1 Správce může plnění smlouvy ověřit sám nebo přes pověřeného auditora. Přednost má písemná odpověď a dostupné podklady.</p>
				<p>
					8.2 Pokud nestačí, umožní zpracovatel kontrolu na místě nebo na dálku po oznámení nejméně 30 dní předem, v pracovní době a s ochranou údajů ostatních zákazníků. Lhůta neplatí, když kontrolu nařídí
					úřad nebo došlo k porušení zabezpečení.
				</p>
			</SectionLegal>

			<SectionLegal id="end" title="9. Konec zpracování">
				<p>9.1 Podle volby správce zpracovatel údaje po skončení služby vrátí, nebo smaže. Kontakty si správce vyexportuje v aplikaci, výmaz spustí smazáním účtu.</p>
				<p>
					9.2 Po smazání účtu zpracovatel údaje {DELETION_GRACE_DAYS} dní uchová, aby šel účet obnovit, a potom je smaže. Ze záloh zmizí nejpozději do dalších 30 dnů.
				</p>
				<p>9.3 Po smazání jednotlivého odhlášeného, nedoručitelného nebo stěžujícího si kontaktu zůstane v účtu otisk jeho adresy, aby se na ni znovu neposílalo. Smaže se s účtem.</p>
				<p>9.4 Otisk adresy, která neexistuje nebo je spamovou pastí, vede zpracovatel jako samostatný správce bez vazby na zákazníka.</p>
			</SectionLegal>

			<SectionLegal id="closing" title="10. Závěr">
				<p>Smlouva se řídí českým právem. Odpovědnost stran se řídí čl. 82 GDPR a obchodními podmínkami.</p>
			</SectionLegal>

			<SectionLegal id="annex-1" title="Příloha 1: Popis zpracování">
				<TableLegal
					rows={[
						["Oblast", "Popis"],
						["Subjekty údajů", "Odběratelé newsletterů správce, lidé, které správce naimportuje, a příjemci zkušebních e-mailů"],
						[
							"Údaje",
							"E-mail, křestní jméno, vlastní pole a štítky správce, země a zdroj přihlášení, data přihlášení, potvrzení a odhlášení, historie změn stavu, záznamy o doručení, otevření a proklicích",
						],
						["Účel", "Vedení seznamu, rozesílání newsletterů a automatických e-mailů, měření výsledků, vyřizování odhlášení a nedoručitelných adres, ochrana před zneužitím"],
						["Povaha", "Ukládání, třídění, odesílání, vyhodnocování, výmaz"],
						["Doba", `Po dobu účtu a ${DELETION_GRACE_DAYS} dní po jeho smazání. Soubor při importu a vynechané adresy nejdéle 7 dní`],
					]}
				/>
			</SectionLegal>

			<SectionLegal id="annex-2" title="Příloha 2: Technická a organizační opatření">
				<ul>
					<li>Přenos dat je šifrovaný (HTTPS) a uložená data šifruje poskytovatel databáze.</li>
					<li>Každý dotaz na data je omezený na účet zákazníka a hlídají to automatické testy.</li>
					<li>Přihlašuje se jednorázovým kódem nebo přes Google, hesla se neukládají.</li>
					<li>Role v týmu určují, kdo smí číst, měnit a odesílat. Přístup jde kdykoli odebrat.</li>
					<li>Klíče API jsou uložené jen jako otisk a jdou zneplatnit.</li>
					<li>Seznamy sdílené mezi zákazníky obsahují jen klíčované otisky adres.</li>
					<li>Veřejné formuláře mají omezený počet požadavků.</li>
					<li>Přístup k provozním systémům má jen zpracovatel, s dvoufázovým ověřením.</li>
				</ul>
			</SectionLegal>

			<SectionLegal id="annex-3" title="Příloha 3: Další zpracovatelé">
				<TableLegal
					rows={[
						["Dodavatel", "Činnost", "Místo zpracování"],
						["Vercel", "Provoz aplikace", "Frankfurt, sídlo v USA"],
						["MongoDB Atlas", "Databáze", "Frankfurt, sídlo v USA"],
						["Amazon Web Services", "Odesílání e-mailů a ukládání obrázků", "Frankfurt, sídlo v USA"],
						["Upstash", "Plánování úloh a omezení požadavků", "EU, sídlo v USA"],
						["OpenAI", "Kontrola obsahu e-mailů, který může obsahovat osobní údaje", "USA"],
						["Automattic (Gravatar)", "Obrázky kontaktů v administraci podle otisku adresy", "USA"],
						["Google", "Ikony e-mailových domén v administraci", "USA"],
					]}
				/>
			</SectionLegal>
		</PageLegal>
	);
}
