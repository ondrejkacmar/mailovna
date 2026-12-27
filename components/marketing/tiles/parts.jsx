import Image from "next/image";
import { Globe, KeyRound, LayoutGrid, Send, Settings, Users, Workflow } from "lucide-react";
import bread from "@/public/marketing/clanek-chleba.webp";
import menu from "@/public/marketing/clanek-menu.webp";
import soup from "@/public/marketing/clanek-polevka.webp";
import wine from "@/public/marketing/clanek-vino.webp";
import { cn } from "@/lib/utils";

// What the tiles' drawings share: the dashboard's surfaces, and one made-up newsletter with its readers: a
// restaurant's, whose issues fit any season.
export const PANEL = "rounded-xl bg-card shadow-border";
export const SUBSCRIBERS = 4_811;
export const NEW_SUBSCRIBERS = 302;
export const NEWSLETTER = "Restaurace Na Rohu";
export const HOST = "restaurace-na-rohu.cz";

// The dashboard's menu (components/NavLinks.jsx).
export const MENU = [
	{ label: "Přehled", icon: LayoutGrid },
	{ label: "Kampaně", icon: Send },
	{ label: "Automatizace", icon: Workflow },
	{ label: "Kontakty", icon: Users },
	{ label: "Nastavení", icon: Settings },
	{ label: "Domény", icon: Globe },
	{ label: "API klíče", icon: KeyRound },
];

export const ISSUES = [
	{ title: "Od pondělí vaříme nové menu", date: "24. prosince", image: menu },
	{ title: "Víno měsíce: ryzlink z Pálavy", date: "17. prosince", image: wine },
	{ title: "Pečeme si vlastní chleba", date: "10. prosince", image: bread },
	{ title: "Recept na naši rajskou polévku", date: "3. prosince", image: soup },
];

export const formatCount = (value) => String(Math.round(value)).replace(/\B(?=(\d{3})+$)/g, "\u00a0");

const formatPercent = (value) => `${value.toFixed(1).replace(".", ",")}\u00a0%`;

// Its last 30 days, as in the app's pictures.
export const NUMBERS = [
	{ label: "Odesláno", value: 18.6, format: (value) => `${value.toFixed(1).replace(".", ",")}\u00a0tis.`, change: "+41 %" },
	{ label: "Otevřeli", value: 46.8, format: formatPercent, change: "+3,7 %" },
	{ label: "Klikli", value: 7.5, format: formatPercent, change: "+2,0 %" },
	{ label: "Odhlásili se", value: 0.2, format: formatPercent, change: "−0,1 %" },
];

// Room is kept for what hasn't come yet, so nothing around it moves.
export const come = (isHere, animation) => (isHere ? animation : "opacity-0");

export function Chips({ items }) {
	return (
		<p className="mt-3 flex flex-wrap gap-1.5 text-xs font-medium">
			{items.map(({ icon: Icon, label }) => (
				<span key={label} className="flex items-center gap-1.5 rounded-full bg-card py-1 pr-2.5 pl-2 shadow-border">
					<Icon aria-hidden="true" className="size-3.5 text-muted-foreground" />
					{label}
				</span>
			))}
		</p>
	);
}

export function Active() {
	return (
		<span className="flex items-center gap-1.5 rounded-full bg-card px-2 py-0.5 text-xs whitespace-nowrap shadow-border">
			<span className="size-1.5 rounded-full bg-emerald-500" />
			Aktivní
		</span>
	);
}

export function Face({ image, className }) {
	return <Image src={image} alt="" sizes="48px" className={cn("size-6 shrink-0 rounded-full object-cover", className)} />;
}

export function Letter({ className }) {
	return <span className={cn("flex shrink-0 items-center justify-center rounded-full bg-foreground font-medium text-background", className)}>R</span>;
}
