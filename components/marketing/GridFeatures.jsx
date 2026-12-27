import Link from "next/link";
import { ArrowRight, FormInput, Funnel, Hand, MailCheck, MousePointerClick, Move, Signature, Split, Tag, Tags } from "lucide-react";
import { getSharedDomain } from "@/lib/config";
import { getHelpHref } from "@/lib/help";
import { cn } from "@/lib/utils";
import Automation from "./tiles/Automation.jsx";
import Contact from "./tiles/Contact.jsx";
import Delivery from "./tiles/Delivery.jsx";
import Domain from "./tiles/Domain.jsx";
import Editor from "./tiles/Editor.jsx";
import Import from "./tiles/Import.jsx";
import Phone from "./tiles/Phone.jsx";
import Schedule from "./tiles/Schedule.jsx";
import Signup from "./tiles/Signup.jsx";
import Stats from "./tiles/Stats.jsx";
import Themes from "./tiles/Themes.jsx";
import TilePlay from "./tiles/TilePlay.jsx";
import Website from "./tiles/Website.jsx";
import { Chips } from "./tiles/parts.jsx";
import { STEPS } from "./tiles/steps.js";

// Two columns on a tablet, where a wide tile takes both and the next narrow one fills the gap it leaves.
export const WIDE = "md:col-span-2 lg:col-span-4";
export const HALF = "lg:col-span-3";
export const NARROW = "lg:col-span-2";

// What Mailovna does, each with a small drawing in the dashboard's own style that plays what happens, and a link to its
// help article. isCropped: the drawing runs out of the tile's bottom.
const FEATURES = [
	{ id: "editor", title: "Editor", text: "Pište jako v dokumentu. Nadpis, obrázek nebo rámeček vložíte klávesou /.", help: ["writing", "editor"], width: WIDE, Drawing: Editor },
	{ id: "schedule", title: "Plánování", text: "Vyberte den a hodinu. E‑mail odejde sám.", help: ["sending"], width: NARROW, Drawing: Schedule },
	{ id: "phone", title: "Náhled v telefonu", text: "Podívejte se, jak bude e‑mail vypadat v Gmailu, ještě než ho odešlete.", help: ["writing"], width: NARROW, Drawing: Phone, isCropped: true },
	{ id: "themes", title: "Vzhledy", text: "Vyberte jeden z 8 vzhledů pro web i e‑maily a upravte barvy a písma.", help: ["design"], width: WIDE, Drawing: Themes },
	{ id: "website", title: "Web", text: "Každý e‑mail má na webu vlastní stránku, kterou najde i Google.", help: ["website"], width: HALF, Drawing: Website, isCropped: true },
	{
		id: "signup",
		title: "Formuláře a API",
		text: "Sbírejte odběratele na svém webu z Mailovny, přes formulář na svých stránkách nebo přes API.",
		help: ["newsletters"],
		chips: [
			{ icon: MailCheck, label: "Dvojité potvrzení" },
			{ icon: Hand, label: "Uvítací e-mail" },
		],
		width: HALF,
		Drawing: Signup,
	},
	{ id: "stats", title: "Statistiky", text: "Vidíte, kdo e‑mail otevřel, na co klikl a jak vám přibývají odběratelé.", help: ["sending"], width: WIDE, Drawing: Stats, isCropped: true },
	{ id: "import", title: "Import", text: "Nahrajte kontakty z jiné služby v souboru CSV.", help: ["importing-contacts"], width: NARROW, Drawing: Import },
	{
		id: "delivery",
		title: "Doručitelnost",
		text: "Hlídáme, aby vaše e‑maily nekončily ve spamu: čistíme seznam a řešíme odhlášení.",
		help: ["deliverability"],
		chips: [
			{ icon: Signature, label: "DKIM, SPF a DMARC" },
			{ icon: MousePointerClick, label: "Odhlášení jedním klikem" },
		],
		width: HALF,
		Drawing: Delivery,
	},
	{ id: "domain", title: "Vlastní doména", text: `${getSharedDomain() ? "Není povinná, ale odběratelé pak uvidí vaši adresu." : "Odběratelé uvidí vaši adresu."} Záznamy pro DNS připravíme, vy je jen vložíte u správce domény.`, help: ["sender-addresses"], width: HALF, Drawing: Domain },
	{
		id: "automation",
		title: "Automatizace",
		text: "Přivítejte nové odběratele nebo jim pošlete kurz po částech. Postup poskládáte z e‑mailů, čekání a podmínek.",
		help: ["automations"],
		chips: [
			{ icon: Move, label: "Přetahování myší" },
			{ icon: Split, label: "Podmínky" },
			{ icon: Tag, label: "Štítky a segmenty" },
		],
		width: WIDE,
		Drawing: Automation,
	},
	{
		id: "contact",
		title: "Kontakty",
		text: "U každého odběratele vidíte, co otevřel, na co klikl a jaké má štítky.",
		help: ["contacts"],
		chips: [
			{ icon: Tags, label: "Štítky" },
			{ icon: FormInput, label: "Pole" },
			{ icon: Funnel, label: "Segmenty" },
		],
		width: NARROW,
		Drawing: Contact,
	},
];

// tiles: the ones to show, each with its width; without it, all of them.
export default function GridFeatures({ tiles }) {
	const features = tiles ? tiles.map(([name, width]) => ({ ...FEATURES.find(({ id }) => id === name), width })) : FEATURES;
	return (
		<ul className="grid gap-4 md:grid-flow-dense md:grid-cols-2 lg:grid-cols-6">
			{features.map(({ id, title, text, help, chips, width, Drawing, isCropped }) => (
				<TilePlay
					key={id}
					as="li"
					steps={STEPS[id]}
					className={cn("flex min-w-0 flex-col overflow-hidden rounded-3xl not-dark:[--muted-foreground:oklch(0.52_0_0)] bg-foreground/[0.035] p-6 ring-1 ring-foreground/[0.03] ring-inset sm:p-8", isCropped && "pb-0 sm:pb-0", width)}
				>
					<h3 className="text-lg font-semibold tracking-tight">
						<Link href={getHelpHref(...help)} className="group/link inline-flex items-center gap-2 rounded-sm">
							{title}
							<ArrowRight aria-hidden="true" className="size-4 text-muted-foreground transition-[translate] duration-150 group-hover/link:translate-x-0.5" />
						</Link>
					</h3>
					<p className="mt-1 text-[15px] leading-6 text-pretty text-muted-foreground">{text}</p>
					{chips && <Chips items={chips} />}
					<div aria-hidden="true" className={cn("text-[13px]", isCropped ? "mt-auto pt-7" : "my-auto pt-7")}>
						<Drawing />
					</div>
				</TilePlay>
			))}
		</ul>
	);
}
