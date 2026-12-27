import Link from "next/link";
import PageLegal, { SectionLegal, getLegalMetadata } from "@/components/marketing/PageLegal";
import { DELETION_GRACE_DAYS } from "@/lib/account-deletion";
import { FREE_EMAILS, areFreeEmailsOn } from "@/lib/free-emails";
import { getOperator } from "@/lib/marketing/operator";
import { SOURCE_URL } from "@/lib/site";

export const metadata = getLegalMetadata({
	title: "Obchodní podmínky",
	description: "Podmínky služby Mailovna: tarify, platby, zrušení, vrácení peněz a co se přes Mailovnu nesmí posílat.",
	path: "/obchodni-podminky",
});

export default function TermsPage() {
	const { name, email } = getOperator();
	const contact = email ? <a href={`mailto:${email}`}>{email}</a> : "kontaktní e-mail v patičce";

	return (
		<PageLegal title="Obchodní podmínky">
			<SectionLegal id="about" title="1. Kdo jsme a co podmínky upravují">
				<p>1.1 Službu Mailovna na adrese mailovna.cz provozuje {name ?? "provozovatel uvedený v patičce webu"} (dále „my“). Nejsme plátci DPH. Kontakt: {contact}.</p>
				<p>1.2 Podmínky upravují smlouvu mezi námi a tím, kdo si založí účet (dále „vy“). Pokud účet zakládáte za firmu nebo jinou organizaci, potvrzujete, že za ni smíte jednat.</p>
				<p>
					1.3 Součástí smlouvy je <Link href="/dpa">zpracovatelská smlouva</Link>. Jak nakládáme s vašimi vlastními údaji, popisuje stránka <Link href="/ochrana-osobnich-udaju">Ochrana osobních údajů</Link>.
				</p>
				<p>1.4 Spotřebitel je člověk, který smlouvu uzavírá mimo své podnikání. Jste-li spotřebitel, nic v těchto podmínkách neomezuje práva, která vám dává zákon.</p>
			</SectionLegal>

			<SectionLegal id="service" title="2. Co služba dělá">
				<p>
					2.1 V Mailovně napíšete newsletter, pošlete ho svým odběratelům a můžete ho zveřejnit na webu. Součástí jsou formuláře pro přihlášení k odběru, správa kontaktů, automatizace, statistiky a
					rozhraní API.
				</p>
				<p>
					2.2 Aktuální funkce popisuje <Link href="/help">nápověda</Link>. Službu průběžně vyvíjíme. O změně, která podstatně zhorší to, za co platíte, vás dáme vědět nejméně 30 dní předem a tarif můžete
					ke dni změny ukončit. Poměrnou část zaplacené ceny vám v takovém případě vrátíme.
				</p>
				<p>
					2.3 Službu používáte v běžném aktuálním prohlížeči s připojením k internetu. K odesílání z vlastní adresy potřebujete doménu a přístup k jejímu nastavení. Náklady na připojení a doménu nesete sami.
				</p>
				<p>
					2.4 Služba je postavená na projektu <a href="https://mailcheap.ai">MailCheap</a> s licencí GNU AGPL verze 3. <a href={SOURCE_URL}>Zdrojový kód</a> je veřejný a podmínky práva z této licence neomezují.
				</p>
			</SectionLegal>

			<SectionLegal id="account" title="3. Účet">
				<p>3.1 K založení účtu potřebujete vlastní e-mailovou adresu. Přihlašujete se kódem, který na ni pošleme, nebo přes Google.</p>
				<p>3.2 Uvádějte pravdivé údaje a chraňte přístup ke své schránce i klíčům API. Když máte podezření, že je někdo zneužil, napište nám hned.</p>
				<p>3.3 K newsletteru můžete přizvat další lidi. Za to, co v něm udělají, odpovídáte vy.</p>
				<p>3.4 Účet si může založit osoba starší 18 let.</p>
			</SectionLegal>

			<SectionLegal id="plans" title="4. Tarify a ceny">
				<p>
					4.1 Tarif určuje, kolik můžete mít aktivních odběratelů a kolik e-mailů odešlete za měsíc. Platné ceny a limity jsou v <Link href="/#cenik">ceníku</Link> a zobrazí se před zaplacením.
				</p>
				<p>4.2 Aktivní odběratel je kontakt, kterému vaše e-maily chodí. Odhlášené a nedoručitelné adresy se do limitu nepočítají.</p>
				<p>
					{areFreeEmailsOn()
						? `4.3 Bez tarifu můžete newsletter připravit. Nový účet má navíc jednorázově ${FREE_EMAILS.emails} e-mailů zdarma na vyzkoušení, pro seznam nejvýš ${FREE_EMAILS.subscribers} odběratelů. Odesílají se ze sdílené adresy a neplatí pro automatizace, web newsletteru ani formuláře. Příděl náleží jednou jedné osobě a po výběru tarifu ani po jeho skončení se nepřevádí ani neobnovuje.`
						: "4.3 Bez tarifu můžete newsletter připravit, nic se ale neodešle."}
				</p>
				<p>4.4 Ceny jsou v korunách a konečné. Pokud se staneme plátci DPH, cenu už zaplaceného období to nezmění.</p>
				<p>4.5 Když dosáhnete limitu tarifu, další odesílání se zastaví, dokud nepřejdete na vyšší tarif nebo nezačne nové období. Vyšší částku vám sami nenaúčtujeme.</p>
			</SectionLegal>

			<SectionLegal id="payment" title="5. Objednávka a platba">
				<p>5.1 Tarif vyberete v ceníku nebo v aplikaci a v platební bráně zkontrolujete tarif, období, cenu a informaci o prodlužování. Údaje tam můžete opravit nebo objednávku opustit. Smlouva o placeném tarifu vzniká zaplacením. Potvrzení se zněním těchto podmínek vám hned pošleme e-mailem.</p>
				<p>5.2 Platí se předem na měsíc nebo na rok přes platební bránu Stripe. Údaje o kartě nevidíme ani neukládáme.</p>
				<p>
					5.3 <strong className="font-semibold text-foreground">Tarif se po skončení období sám prodlouží</strong> na stejně dlouhé období za cenu platnou v den prodloužení, dokud ho nezrušíte. Na stránce pro
					zrušení si můžete nechat poslat upozornění tři dny předem.
				</p>
				<p>5.4 Na vyšší tarif přejdete hned a doplatíte rozdíl. Nižší tarif nebo kratší období začne platit po skončení zaplaceného období.</p>
				<p>5.5 Když se platba nepodaří, zkusíme ji opakovat. Pokud neprojde ani potom, tarif skončí.</p>
				<p>5.6 Změnu ceny oznámíme e-mailem nejméně 30 dní předem. Platí od nejbližšího prodloužení. Když s ní nesouhlasíte, tarif do té doby zrušte.</p>
				<p>5.7 Doklad o zaplacení najdete po přihlášení na stránce Platby.</p>
			</SectionLegal>

			<SectionLegal id="refunds" title="6. Zrušení a vrácení peněz">
				<p>6.1 Tarif můžete zrušit kdykoli na stránce Platby. Poběží do konce zaplaceného období a potom se neprodlouží.</p>
				<p>6.2 Peníze za nevyužitou část období nevracíme. Výjimkou jsou případy podle čl. 2.2, 6.4, 7, 9.6, 10 a 14.1 a všechny ostatní, kde vám vrácení zaručuje zákon.</p>
				<p>6.3 Po skončení tarifu se zastaví odesílání, web newsletteru, formuláře i přístup přes API. Obsah a kontakty zůstanou uložené, dokud účet nesmažete, abyste se mohli vrátit.</p>
				<p>
					6.4 Pokud newsletter nového zákazníka nepřijmeme nebo jeho účet zablokujeme dřív, než odejde druhý newsletter a než se tarif poprvé prodlouží, případ posoudí člověk. Může tarif zrušit a celou platbu
					vrátit.
				</p>
				<p>6.5 Peníze vracíme stejným způsobem, jakým jste zaplatili. Na kartě se obvykle objeví do 5 až 10 pracovních dnů. O vrácení nám napište na {contact}.</p>
			</SectionLegal>

			<SectionLegal id="withdrawal" title="7. Odstoupení od smlouvy pro spotřebitele">
				<p>7.1 Jste-li spotřebitel, máte právo odstoupit od smlouvy o placeném tarifu do 14 dnů ode dne jejího uzavření, a to bez udání důvodu.</p>
				<p>
					7.2 Odstoupíte online na stránce <Link href="/odstoupeni-od-smlouvy">Odstoupení od smlouvy</Link>, na kterou vede odkaz v patičce webu. Přijetí vám bez zbytečného odkladu potvrdíme e-mailem, včetně obsahu
					prohlášení a data a času jeho odeslání. Můžete nám také poslat jakékoli jiné jednoznačné prohlášení na {contact} nebo poštou na naši adresu. <a href="#withdrawal-form">Vzorový formulář</a>{" "}
					použít můžete, ale nemusíte.
				</p>
				<p>7.3 Lhůta je dodržená, když odstoupení odešlete před jejím uplynutím.</p>
				<p>
					7.4 Peníze vrátíme bez zbytečného odkladu, nejpozději do 14 dnů ode dne, kdy nám odstoupení dojde, a stejným způsobem, jakým jste zaplatili. Nic si za to neúčtujeme.
				</p>
				<p>
					7.5 Tarif na vaši žádost zapneme hned po zaplacení. Právo odstoupit vám tím nezaniká a i když jste ho mezitím používali, vrátíme vám celou zaplacenou částku.
				</p>
				<p>7.6 Po odstoupení tarif skončí. Účet a jeho obsah zůstanou, dokud je nesmažete.</p>
			</SectionLegal>

			<SectionLegal id="prohibited" title="8. Co se nesmí">
				<p>
					8.1 Posílejte jen lidem, kteří se k odběru vašeho newsletteru sami přihlásili nebo k němu máte jiný zákonný důvod podle § 7 zákona č. 480/2004 Sb. Na vyžádání nám původ kontaktů doložte.
				</p>
				<p>8.2 Přes Mailovnu je zakázané posílat ani zveřejňovat:</p>
				<ul>
					<li>phishing, tedy lákání hesel, čísel karet a jednorázových kódů, a odkazy na falešné přihlašovací stránky,</li>
					<li>zprávy, které se vydávají za banku, úřad, dopravce, známou značku nebo cizí osobu,</li>
					<li>podvody, například falešné výhry, faktury a pokuty nebo investice do kryptoměn s platbou předem,</li>
					<li>nabídky zaručeného či snadného výdělku, pyramidové hry a nábor do víceúrovňového prodeje,</li>
					<li>škodlivé programy, nelegálně upravený software a odkazy na ně,</li>
					<li>pornografii a nabídku sexuálních služeb,</li>
					<li>konopí, výrobky s CBD a THC, peptidy a výzkumné látky, steroidy, léky na předpis bez předpisu, přípravky slibující vyléčení nemocí, padělky a falešné doklady,</li>
					<li>propagaci kasin, sázek a jejich bonusů,</li>
					<li>e-maily lidem, kteří se nepřihlásili, včetně obchodních nabídek bez vyžádání a adres koupených, pronajatých nebo posbíraných na internetu,</li>
					<li>jakýkoli jiný obsah, který porušuje zákon nebo práva druhých.</li>
				</ul>
				<p>8.3 Zprávy o těchto tématech ani parodie zakázané nejsou.</p>
				<p>8.4 Každý e-mail musí obsahovat funkční odkaz na odhlášení, pravdivého odesílatele a jeho poštovní adresu. Mailovna tyto údaje doplňuje, neodstraňujte je.</p>
				<p>8.5 Mailovna měří otevření a prokliky, aby vám ukázala statistiky. Své odběratele o tom informujte, a pokud k tomu zákon vyžaduje souhlas, získejte ho při přihlášení k odběru.</p>
				<p>8.6 Službu nepřetěžujte, neobcházejte její limity a nezkoušejte její zabezpečení bez naší předchozí dohody.</p>
			</SectionLegal>

			<SectionLegal id="moderation" title="9. Kontrola obsahu a omezení účtu">
				<p>
					9.1 Obsah před odesláním kontrolujeme, aby se e-maily všech zákazníků doručovaly. Část kontroly dělá automat, který obsah e-mailů posílá službě OpenAI. Když si není jistý, e-mail počká na člověka.
				</p>
				<p>9.2 Odesílání můžeme pozastavit nebo účet zablokovat, když</p>
				<ul>
					<li>porušíte čl. 8,</li>
					<li>podíl nedoručených e-mailů nebo stížností na spam ohrožuje doručování ostatním,</li>
					<li>to vyžaduje zákon, soud, úřad nebo náš poskytovatel odesílání.</li>
				</ul>
				<p>
					9.3 Při rozhodování bereme v úvahu závažnost, opakování a práva všech, kterých se věc týká. O omezení vám pošleme zprávu, ve které uvedeme, čeho se týká, z jakých skutečností vycházíme, které
					pravidlo nebo předpis jste porušili, zda rozhodoval automat a jak se můžete bránit.
				</p>
				<p>9.4 Námitku podáte odpovědí nebo na {contact} do 6 měsíců. Posoudí ji člověk, ne automat. Právo obrátit se na soud vám zůstává.</p>
				<p>
					9.5 Nezákonný obsah na webech newsletterů nám může kdokoli nahlásit na {contact}. Uveďte přesný odkaz, proč obsah pokládáte za nezákonný, své jméno a e-mail a prohlášení, že oznámení podáváte v
					dobré víře. Jméno a e-mail nejsou nutné u obsahu, který zobrazuje sexuální zneužívání dětí. Přijetí potvrdíme, oznámení posoudíme bez zbytečného odkladu a o výsledku vás informujeme.
				</p>
				<p>9.6 Po dobu blokace se tarif neúčtuje. Trvá-li déle než 30 dní, tarif skončí. Pokud jste čl. 8 neporušili, vrátíme vám poměrnou část ceny.</p>
				<p>9.7 Na stejném kontaktu nás najdou úřady i uživatelé podle nařízení (EU) 2022/2065 o digitálních službách. Odpovídáme česky, slovensky a anglicky.</p>
			</SectionLegal>

			<SectionLegal id="defects" title="10. Dostupnost a vady">
				<p>10.1 Snažíme se, aby služba běžela nepřetržitě, konkrétní procento dostupnosti ale neslibujeme. Plánovanou delší odstávku oznámíme předem.</p>
				<p>10.2 Doručení do schránky ovlivňuje také poskytovatel schránky příjemce, vaše doména a obsah. Umístění v doručené poště proto zaručit nemůžeme.</p>
				<p>
					10.3 Odpovídáme za to, že služba nemá vady po celou dobu trvání smlouvy a že ji udržujeme aktuální. Vadu nahlaste na {contact} s popisem, co se stalo, a uveďte, zda chcete opravu, slevu nebo
					skončit. Přijetí vám potvrdíme e-mailem.
				</p>
				<p>
					10.4 Spotřebitel má práva z vad digitální služby podle § 2389a a následujících občanského zákoníku. Vadu odstraníme v přiměřené době. Když to nejde, neuděláme to, vada se vrátí nebo je
					podstatná, můžete chtít přiměřenou slevu nebo od smlouvy odstoupit. Reklamaci spotřebitele vyřídíme nejpozději do 30 dnů a o výsledku mu pošleme potvrzení.
				</p>
			</SectionLegal>

			<SectionLegal id="liability" title="11. Odpovědnost">
				<p>11.1 Za obsah, který posíláte a zveřejňujete, a za oprávnění psát svým odběratelům odpovídáte vy.</p>
				<p>11.2 Vůči podnikatelům je naše povinnost nahradit újmu omezená částkou, kterou nám zaplatili za posledních 12 měsíců, a nehradíme ušlý zisk.</p>
				<p>11.3 Omezení neplatí pro újmu způsobenou úmyslně nebo z hrubé nedbalosti, pro újmu na přirozených právech člověka ani vůči spotřebitelům.</p>
			</SectionLegal>

			<SectionLegal id="content" title="12. Váš obsah a data">
				<p>12.1 Obsah i seznam odběratelů patří vám. Nám dáváte jen oprávnění je ukládat, zobrazovat a rozesílat v rozsahu nutném pro provoz služby.</p>
				<p>12.2 Kontakty si můžete kdykoli vyexportovat.</p>
				<p>12.3 Seznamy odběratelů neprodáváme ani nepoužíváme pro vlastní sdělení.</p>
			</SectionLegal>

			<SectionLegal id="deletion" title="13. Smazání účtu">
				<p>13.1 Účet smažete na stránce Účet, jakmile skončí placený tarif a neběží žádná rozesílka.</p>
				<p>13.2 Účet se hned zastaví. Do {DELETION_GRACE_DAYS} dnů ho obnovíte přihlášením. Potom se newslettery, kontakty, kampaně a obrázky natrvalo smažou.</p>
			</SectionLegal>

			<SectionLegal id="closing" title="14. Závěr">
				<p>
					14.1 Podmínky můžeme v přiměřeném rozsahu měnit, když se změní zákon, funkce služby, dodavatelé nebo je potřeba službu zabezpečit. Změnu oznámíme e-mailem nejméně 30 dní předem. Můžete ji
					odmítnout a smlouvu do dne účinnosti ukončit bez postihu. Poměrnou část ceny vám vrátíme.
				</p>
				<p>14.2 Smlouva se řídí českým právem a spory řeší české soudy. Spotřebiteli zůstává ochrana podle práva země, kde bydlí.</p>
				<p>
					14.3 Když se nedohodneme, může spotřebitel podat návrh na mimosoudní řešení sporu u <a href="https://coi.gov.cz/informace-o-adr/">České obchodní inspekce</a>, a to do jednoho roku od chvíle, kdy u
					nás právo poprvé uplatnil. Dohled nad ochranou spotřebitele má také Česká obchodní inspekce, nad ochranou osobních údajů Úřad pro ochranu osobních údajů.
				</p>
				<p>14.4 Smlouvu uzavíráme v češtině a elektronicky, ukládáme ji a její znění vám na požádání znovu pošleme. Neřídíme se žádným zvláštním kodexem chování.</p>
				<p>14.5 Když je některé ustanovení neplatné, ostatní platí dál.</p>
			</SectionLegal>

			<SectionLegal id="withdrawal-form" title="Vzorový formulář pro odstoupení od smlouvy">
				<p>Vyplňte a pošlete zpět, jen pokud chcete od smlouvy odstoupit. Rychlejší je <Link href="/odstoupeni-od-smlouvy">odstoupení online</Link>.</p>
				<ul>
					<li>
						Adresát: {name ?? "provozovatel Mailovny"}, {contact}
					</li>
					<li>Oznamuji, že tímto odstupuji od smlouvy o poskytování služby: tarif Mailovny</li>
					<li>Datum objednání:</li>
					<li>Jméno a příjmení spotřebitele:</li>
					<li>Adresa spotřebitele:</li>
					<li>E-mail účtu:</li>
					<li>Podpis (jen v listinné podobě):</li>
					<li>Datum:</li>
				</ul>
			</SectionLegal>
		</PageLegal>
	);
}
