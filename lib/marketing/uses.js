import bistro from "@/public/marketing/vyuziti-bistro.webp";
import hotel from "@/public/marketing/vyuziti-hotel.webp";
import kolo from "@/public/marketing/vyuziti-kolo.webp";
import masaz from "@/public/marketing/vyuziti-masaz.webp";
import sport from "@/public/marketing/vyuziti-sport.webp";
import vino from "@/public/marketing/vyuziti-vino.webp";

// Who writes with Mailovna: the group as it follows "Emailing pro", what a newsletter does for them, and one they could
// send. The senders are made up, so are their logos (IconSender.jsx); the photos are in the public domain (CC0),
// the hotel and the cyclist are from Unsplash (its licence), Bára's face from Untitled UI's free avatars.
export const USES = [
	{
		group: "restaurace a kavárny",
		text: "Dejte vědět o novém menu nebo degustaci. Hosté se přihlásí třeba přes odkaz na účtence.",
		from: "Restaurace Na Rohu",
		photo: bistro,
		subject: "Od pondělí vaříme nové menu",
		at: "9:41",
	},
	{
		group: "influencery a tvůrce",
		text: "Pište svým sledujícím přímo, bez ohledu na algoritmy sociálních sítí. Každý e‑mail zůstane i na vašem webu.",
		from: "Bára na kole",
		photo: kolo,
		subject: "5 tras, které jsem letos projela",
		at: "8:30",
	},
	{
		group: "hotely a penziony",
		text: "Nabídněte hostům volné termíny mimo sezonu. Rezervují rovnou u vás, bez provize portálům.",
		from: "Hotel Na Náměstí",
		photo: hotel,
		subject: "Volný víkend i se snídaní",
		at: "8:05",
	},
	{
		group: "trenéry a maséry",
		text: "Připomeňte se klientům. Pošlete jim volné termíny a k tomu radu, co můžou dělat doma.",
		from: "Masáže Jana",
		photo: masaz,
		subject: "Volné termíny a tři cviky na záda",
		at: "včera",
	},
	{
		group: "vinařství a pivovary",
		text: "Pozvěte do sklepa a řekněte o nové várce lidem, kterým u vás chutnalo.",
		from: "Rodinné vinařství",
		photo: vino,
		subject: "Nový ryzlink je v lahvích",
		at: "pondělí",
	},
	{
		group: "kluby a spolky",
		text: "Pošlete členům a rodičům rozpis zápasů, pozvěte na akci nebo na nábor. Spolkům dáváme slevu.",
		from: "SK Horní Dolní",
		photo: sport,
		subject: "Nábor dětí a rozpis jarních zápasů",
		at: "neděle",
	},
];
