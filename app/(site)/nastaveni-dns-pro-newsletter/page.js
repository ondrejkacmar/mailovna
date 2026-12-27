import Image from "next/image";
import Link from "next/link";
import { ButtonTry, HEADING, LINK, SectionQuestions, SectionStart, TITLE, WIDTH } from "@/components/marketing/PartsSearch";
import Domain from "@/components/marketing/tiles/Domain";
import { STEPS } from "@/components/marketing/tiles/steps";
import TilePlay from "@/components/marketing/tiles/TilePlay";
import { getSharedDomain } from "@/lib/config";
import { getHelpHref } from "@/lib/help";
import { DNS_PATH, HOTELS_PATH, RESTAURANTS_PATH } from "@/lib/marketing/pages";
import { cn } from "@/lib/utils";
// Both photos are from Unsplash (its licence).
import laptop from "@/public/marketing/dns-notebook.webp";
import mailboxes from "@/public/marketing/dns-schranky.webp";

export const metadata = {
	title: { absolute: "Jak nastavit DNS pro newsletter: DKIM, SPF a DMARC · Mailovna" },
	description: "Které DNS záznamy potřebujete, aby newsletter chodil z vaší domény, kam je vložit u WEDOS, Forpsi, Active24 a dalších a jaké chyby se dělají nejčastěji.",
	alternates: { canonical: DNS_PATH },
};

// As the Domains page gives them for SES in eu-central-1 (lib/ses.js, lib/domain-records.js), with a made-up key.
const RECORDS = [
	{ name: "Podpis (DKIM)", type: "CNAME", host: "abc123._domainkey", value: "abc123.dkim.amazonses.com", note: "Tři záznamy, každý s jiným kódem" },
	{ name: "Vrácené e‑maily", type: "MX", host: "bounce", value: "10 feedback-smtp.eu-central-1.amazonses.com", note: "Číslo 10 je priorita" },
	{ name: "Vrácené e‑maily (SPF)", type: "TXT", host: "bounce", value: "v=spf1 include:amazonses.com ~all" },
	{ name: "DMARC", type: "TXT", host: "_dmarc", value: "v=DMARC1; p=none;", note: "Jen když ho doména ještě nemá" },
];

const MEANINGS = [
	["DKIM", "Digitální podpis. Schránka podle něj pozná, že e‑mail opravdu poslala vaše doména a že ho cestou nikdo nezměnil."],
	["SPF", "Seznam serverů, které smějí vaším jménem posílat. Mailovna pro něj používá vlastní subdoménu bounce, takže SPF pro vaši běžnou poštu zůstane, jak je."],
	["DMARC", "Říká schránkám, co dělat s e‑mailem, který kontrolou neprojde. Hodnota p=none znamená, že se nic nezahazuje, a pro začátek je správná."],
];

const STEPS_TO_DO = [
	["Přidejte doménu v Mailovně", "Na stránce Domény zadejte svou doménu a jméno, které chcete mít před zavináčem, třeba ahoj. Vlastní doména je součástí každého placeného tarifu."],
	["Otevřete správu DNS", "Najdete ji tam, kde se doména spravuje. Obvykle to je firma, u které ji platíte."],
	["Vložte záznamy", "Mailovna vám ukáže všechny názvy a hodnoty. U každého je tlačítko na zkopírování, nic nepřepisujte ručně."],
	["Nechte záznamy zkontrolovat", "Klikněte na Zkontrolovat teď. Změny se můžou projevit za pár minut, ale taky až za několik hodin."],
	["Nastavte adresu u newsletteru", "Až bude doména ověřená, vyberte ji u svého newsletteru. Další e‑maily už půjdou z vaší adresy."],
];

const PLACES = [
	["WEDOS (nově VEDOS)", "V zákaznické administraci zvolte nahoře DNS, otevřete svou doménu a vlevo klikněte na DNS záznamy. Po přidání záznamů klikněte na aplikovat změny.", "https://kb.vedos.cz/dns/zaznamy/"],
	["Forpsi", "V zákaznické administraci otevřete Domény, vyberte svou doménu a přejděte na úpravu DNS záznamů. Pokud tam není, doména používá cizí DNS servery.", "https://support.forpsi.com/kb/a2410/dns-zaznamy.aspx"],
	["Active24", "V zákaznickém centru otevřete Domény, vyberte svou doménu a klikněte na DNS záznamy. Zvolte typ záznamu, vyplňte ho a uložte tlačítkem Přidat DNS záznam.", "https://faq.active24.com/cz/866013-Nastaven%C3%AD-DNS-z%C3%A1znam%C5%AF-A-AAAA-MX-CNAME-TXT"],
	["Cloudflare", "Otevřete doménu a v nabídce DNS přidejte záznamy. U záznamů CNAME vypněte proxy, tedy oranžový mrak, jinak je schránky neuvidí.", "https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-dns-records/"],
	["Někdo jiný", "Hledejte v administraci správu DNS nebo DNS záznamy. Když ji nenajdete, pošlete záznamy podpoře nebo tomu, kdo se vám stará o web."],
];

const MISTAKES = [
	["Doména je v názvu dvakrát", "Většina správců doplní doménu za název sama. Když vložíte celý název, vznikne bounce.vasedomena.cz.vasedomena.cz. Zkopírujte jen část, kterou Mailovna ukazuje jako název."],
	["Dva záznamy DMARC", "Doména smí mít jen jeden. Pokud ho už máte, druhý nepřidávejte, Mailovna si vystačí s tím stávajícím."],
	["Upravené SPF hlavní domény", "Na záznam SPF pro svou běžnou poštu nesahejte. Mailovna má vlastní na subdoméně bounce."],
	["Priorita na špatném místě", "Některé administrace mají pro prioritu záznamu MX zvláštní pole. Pak do něj napište 10 a do hodnoty jen adresu serveru."],
	["Netrpělivost", "Když se záznam hned nenajde, počkejte. Než ho začnete měnit, porovnejte ho znak po znaku s tím, co ukazuje Mailovna."],
];

const QUESTIONS = [
	["Přestane mi kvůli tomu chodit běžná pošta?", "Ne, pokud záznamy jen přidáte a stávající neměníte. Záznam MX pro newsletter patří na subdoménu bounce, takže záznam MX vaší běžné pošty zůstane beze změny."],
	[
		"Musím mít vlastní doménu, když chci posílat newsletter?",
		getSharedDomain()
			? "Ne. Mailovna vám dá adresu, ze které můžete odesílat hned a bez nastavování. Vlastní doménu přidáte kdykoli později, kontakty ani e‑maily tím neztratíte."
			: "Ano, e‑maily odcházejí z vaší adresy. Doménu si pořídíte u kteréhokoli registrátora.",
	],
	["Můžu odesílat z adresy na Gmailu nebo Seznamu?", "Ne. Do DNS těchto domén nemáte přístup, takže nejde dokázat, že newsletter posíláte vy. Potřebujete vlastní doménu, třeba tu, na které máte web."],
	["Mám použít hlavní doménu, nebo subdoménu?", "Pro malý newsletter stačí hlavní doména, lidé ji znají. Subdoména, třeba news.vasedomena.cz, se hodí, když chcete mít pověst newsletteru oddělenou od běžné pošty."],
	["Vyžaduje DMARC Gmail?", "Ano, od každého, kdo na Gmail pošle víc než 5 000 zpráv denně. Mailovna ho chce po každé doméně, protože pomáhá i menším odesílatelům."],
	["Skončí pak e‑maily určitě v doručené poště?", "Jistotu nedá nikdo. Záznamy dokážou, že e‑mail je od vás. Dál rozhoduje, jestli píšete lidem, kteří o to stojí, a jestli e‑maily otevírají."],
	["Co když se záznam později ztratí?", "Mailovna záznamy u ověřené domény kontroluje každý den. Když některý chybí, odesílání z domény zastaví a pošle vám e‑mail, co je potřeba opravit."],
];

export default function DnsPage() {
	return (
		<main>
			<section className={cn(WIDTH, "grid grid-cols-1 items-center gap-x-14 gap-y-10 pt-12 sm:pt-20 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]")}>
				<div>
					<h1 className={TITLE}>Jak nastavit DNS, aby newsletter chodil z&nbsp;vaší domény</h1>
					<p className="mt-6 max-w-xl text-lg leading-8 text-pretty text-muted-foreground">
						Ke své doméně přidáte šest záznamů. Připraví je za vás Mailovna, vy je jen zkopírujete. Odběratelé pak v&nbsp;odesílateli uvidí vaši adresu a&nbsp;schránky poznají, že jste to opravdu vy.
					</p>
					<div className="mt-8">
						<ButtonTry />
					</div>
				</div>
				<TilePlay steps={STEPS.domain} aria-hidden="true" className="rounded-3xl bg-foreground/[0.035] p-6 text-[13px] ring-1 ring-foreground/[0.03] ring-inset sm:p-8">
					<Domain />
				</TilePlay>
			</section>

			<section id="postup" className={cn(WIDTH, "grid scroll-mt-14 gap-x-12 gap-y-10 pt-28 sm:pt-36 lg:grid-cols-[2fr_3fr]")}>
				<h2 className={cn(HEADING, "lg:sticky lg:top-24 lg:self-start")}>Postup krok za krokem</h2>
				<ol className="divide-y divide-border/70 border-y">
					{STEPS_TO_DO.map(([title, text], index) => (
						<li key={title} className="flex gap-5 py-6">
							<span aria-hidden="true" className="w-6 shrink-0 font-display text-2xl leading-7 text-muted-foreground tabular-nums">{index + 1}</span>
							<div>
								<h3 className="font-medium">{title}</h3>
								<p className="mt-1 text-[15px] leading-7 text-pretty text-muted-foreground">{text}</p>
							</div>
						</li>
					))}
				</ol>
			</section>

			<section id="zaznamy" className={cn(WIDTH, "scroll-mt-14 pt-28 sm:pt-36")}>
				<h2 className={HEADING}>Které záznamy to jsou</h2>
				<p className="mt-4 max-w-2xl leading-7 text-pretty text-muted-foreground">
					Takhle vypadají. Přesné hodnoty najdete v&nbsp;Mailovně na stránce Domény, protože kódy u&nbsp;podpisu má každá doména jiné. Odsud je proto nekopírujte.
				</p>
				<div className="mt-10 overflow-hidden rounded-3xl bg-card shadow-float">
					<table className="w-full text-left text-sm">
						<caption className="sr-only">Příklad DNS záznamů pro odesílání newsletteru</caption>
						<thead className="hidden border-b border-border/70 text-muted-foreground md:table-header-group">
							<tr>
								{["K čemu", "Typ", "Název", "Hodnota"].map((label) => (
									<th key={label} scope="col" className="px-4 py-4 font-normal first:pl-8 last:pr-8">
										{label}
									</th>
								))}
							</tr>
						</thead>
						<tbody className="divide-y divide-border/70">
							{RECORDS.map(({ name, type, host, value, note }) => (
								<tr key={name} className="block px-5 py-5 align-top md:table-row md:p-0">
									<th scope="row" className="block pb-3 font-medium md:table-cell md:px-4 md:py-5 md:pl-8">
										{name}
										{note && <span className="mt-0.5 block text-[13px] font-normal text-muted-foreground">{note}</span>}
									</th>
									{[
										["Typ", type],
										["Název", host],
										["Hodnota", value],
									].map(([label, text]) => (
										<td key={label} className="flex gap-3 py-1 font-mono text-[13px] md:table-cell md:px-4 md:py-5 md:last:pr-8">
											<span className="w-16 shrink-0 font-sans text-muted-foreground md:hidden">{label}</span>
											<span className="min-w-0 wrap-anywhere">{text}</span>
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<div className="mt-14 grid items-center gap-x-14 gap-y-10 lg:grid-cols-2">
					<Image src={mailboxes} alt="Stěna zelených poštovních schránek s čísly bytů" sizes="(min-width: 64rem) 34rem, 100vw" className="aspect-[16/10] w-full rounded-3xl object-cover shadow-float lg:aspect-[5/4]" />
					<dl className="grid gap-y-8">
						{MEANINGS.map(([term, text]) => (
							<div key={term}>
								<dt className="text-lg font-semibold tracking-tight">{term}</dt>
								<dd className="mt-2 text-[15px] leading-7 text-pretty text-muted-foreground">{text}</dd>
							</div>
						))}
					</dl>
				</div>
			</section>

			<section id="kde" className={cn(WIDTH, "grid scroll-mt-14 gap-x-12 gap-y-10 pt-28 sm:pt-36 lg:grid-cols-[2fr_3fr]")}>
				<div>
					<h2 className={HEADING}>Kde záznamy přidat</h2>
					<Image src={laptop} alt="Notebook a káva na dřevěném stole u okna" sizes="(min-width: 64rem) 25rem, 100vw" className="mt-10 aspect-[16/10] w-full rounded-3xl object-cover shadow-float lg:aspect-[4/5]" />
				</div>
				<dl className="divide-y divide-border/70 border-y">
					{PLACES.map(([name, text, href]) => (
						<div key={name} className="grid gap-x-8 gap-y-1 py-6 sm:grid-cols-[1fr_4fr]">
							<dt className="font-medium">{name}</dt>
							<dd className="text-[15px] leading-7 text-pretty text-muted-foreground">
								{text}{" "}
								{href && (
									<a href={href} target="_blank" rel="noopener" aria-label={`Návod ${name}`} className={cn(LINK, "whitespace-nowrap")}>
										Jejich návod
									</a>
								)}
							</dd>
						</div>
					))}
				</dl>
			</section>

			<section id="chyby" className={cn(WIDTH, "scroll-mt-14 pt-28 sm:pt-36")}>
				<h2 className={HEADING}>Nejčastější chyby</h2>
				<ul className="mt-10 grid gap-x-12 gap-y-10 sm:mt-14 sm:grid-cols-2">
					{MISTAKES.map(([title, text]) => (
						<li key={title} className="max-w-md">
							<h3 className="text-lg font-semibold tracking-tight">{title}</h3>
							<p className="mt-2 text-[15px] leading-7 text-pretty wrap-break-word text-muted-foreground">{text}</p>
						</li>
					))}
				</ul>
				<p className="mt-12 text-[15px] leading-7">
					Podrobnosti o&nbsp;adresách a&nbsp;doménách najdete v&nbsp;<Link href={getHelpHref("sender-addresses")} className={LINK}>nápovědě</Link>. Když si nevíte rady, <Link href="/kontakt" className={LINK}>napište nám</Link>.
				</p>
			</section>

			<SectionQuestions questions={QUESTIONS} />

			<SectionStart heading="Začněte bez nastavování">
				<p className="mt-10 text-sm text-muted-foreground">
					Pro koho se hodí: <Link href={RESTAURANTS_PATH} className={LINK}>restaurace a kavárny</Link>, <Link href={HOTELS_PATH} className={LINK}>hotely a penziony</Link>
				</p>
			</SectionStart>
		</main>
	);
}
