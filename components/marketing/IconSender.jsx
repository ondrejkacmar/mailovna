import Image from "next/image";
import bara from "@/public/marketing/tvar-bara.webp";
import hotel from "@/public/marketing/tvar-hotel.webp";
import jana from "@/public/marketing/tvar-jana.webp";

const PHOTOS = { "Bára na kole": bara, "Hotel Na Náměstí": hotel, "Masáže Jana": jana };

// Made-up logos of the made-up senders in lib/marketing/uses.js, drawn to fill the circle mail apps show a
// sender in. Their gradients' ids are fixed: a page shows each logo once.
const LOGOS = {
	"Restaurace Na Rohu": (
		<>
			<defs>
			<linearGradient id="rohu-wall" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#24443f" /><stop offset="1" stopColor="#0f2624" /></linearGradient>
			<linearGradient id="rohu-red" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f0644a" /><stop offset="1" stopColor="#b22a1c" /></linearGradient>
			<linearGradient id="rohu-cream" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fffaf0" /><stop offset="1" stopColor="#e2cfae" /></linearGradient>
			<radialGradient id="rohu-plate" cx="0.38" cy="0.3" r="0.8"><stop stopColor="#fff" /><stop offset="0.65" stopColor="#fbf0df" /><stop offset="1" stopColor="#d3b88f" /></radialGradient>
			<linearGradient id="rohu-steel" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#fff" /><stop offset="1" stopColor="#c3cbc8" /></linearGradient>
			</defs>
			<path d="M0 0h64v64H0Z" fill="url(#rohu-wall)" />
			<path d="M0 0h64v22H0Z" fill="url(#rohu-cream)" />
			<path d="M0 0h15.500L12.8 22v1a6.400 6.400 0 0 1-12.800 0ZM26 0h12l.4 23a6.400 6.400 0 0 1-12.800 0ZM48.500 0H64v23a6.400 6.400 0 0 1-12.800 0v-1Z" fill="url(#rohu-red)" />
			<path d="M12.800 22h12.800v1a6.400 6.400 0 0 1-12.800 0ZM38.400 22h12.800v1a6.400 6.400 0 0 1-12.800 0Z" fill="#e2cfae" />
			<path d="M0 20.500h64V23H0Z" fill="#000" fillOpacity="0.12" />
			<g transform="translate(5.8 7.5) scale(0.82)">
			<circle cx="32" cy="45.500" r="12" fill="#000" fillOpacity="0.25" />
			<circle cx="32" cy="44" r="12" fill="url(#rohu-plate)" />
			<circle cx="32" cy="44" r="7.500" fill="none" stroke="#d9c19a" strokeWidth="1.2" />
			<path d="M10 33h1.600v6h1.200v-6h1.600v6h1.200v-6h1.600v7.500a3.400 3.400 0 0 1-2.100 3.100V55a1.500 1.500 0 0 1-3 0V43.600A3.400 3.400 0 0 1 10 40.500Z" fill="url(#rohu-steel)" />
			<path d="M50 33c3.200 1.500 4.200 5.500 4 12.500h-1V55a1.500 1.500 0 0 1-3 0Z" fill="url(#rohu-steel)" />
			</g>
		</>
	),
	"Rodinné vinařství": (
		<>
			<defs>
			<linearGradient id="vino-label" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fffaf0" /><stop offset="1" stopColor="#e6d2ac" /></linearGradient>
			<radialGradient id="vino-grape" cx="0.33" cy="0.28" r="0.8"><stop stopColor="#f3a9c9" /><stop offset="0.3" stopColor="#a52a5e" /><stop offset="1" stopColor="#43082a" /></radialGradient>
			<linearGradient id="vino-leaf" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#a9d45c" /><stop offset="1" stopColor="#3c7a2b" /></linearGradient>
			</defs>
			<path d="M0 0h64v64H0Z" fill="url(#vino-label)" />
			<g transform="translate(3.200 2.200) scale(0.9)">
			<path d="M31 23c0-7 1-10 4-13.5" fill="none" stroke="#6b4a22" strokeWidth="2.5" strokeLinecap="round" />
			<path d="M33 19c1-7 8-10 16-7-1 7-8 11-16 7Z" fill="url(#vino-leaf)" />
			<circle cx="20.5" cy="27" r="6" fill="url(#vino-grape)" />
			<circle cx="43.5" cy="27" r="6" fill="url(#vino-grape)" />
			<circle cx="32" cy="26" r="6" fill="url(#vino-grape)" />
			<circle cx="26" cy="35" r="6" fill="url(#vino-grape)" />
			<circle cx="38" cy="35" r="6" fill="url(#vino-grape)" />
			<circle cx="32" cy="44.5" r="6" fill="url(#vino-grape)" />
			<circle cx="26.2" cy="44.5" r="6" fill="url(#vino-grape)" />
			<circle cx="37.8" cy="44.5" r="6" fill="url(#vino-grape)" />
			<circle cx="32" cy="53" r="6" fill="url(#vino-grape)" />
			</g>
		</>
	),
	"SK Horní Dolní": (
		<>
			<defs>
			<linearGradient id="klub-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff0b8" /><stop offset="0.45" stopColor="#d9a02c" /><stop offset="1" stopColor="#80540f" /></linearGradient>
			<linearGradient id="klub-blue" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#3f7df0" /><stop offset="1" stopColor="#0f2f86" /></linearGradient>
			<radialGradient id="klub-ball" cx="0.35" cy="0.28" r="0.85"><stop stopColor="#fff" /><stop offset="0.6" stopColor="#e3e8f0" /><stop offset="1" stopColor="#8b97ab" /></radialGradient>
			<clipPath id="klub-inside"><path d="M32 5.5 56.5 12v20c0 14-9 23-24.5 28.500C16.5 55 7.5 46 7.5 32V12Z" /></clipPath>
			</defs>
			<path d="M0 0h64v64H0Z" fill="#dfe8fa" />
			<g transform="translate(7.700 8.300) scale(0.76)">
			<path d="M32 1 61 8.500V32c0 17-11 27-29 32C14 59 3 49 3 32V8.500Z" fill="url(#klub-gold)" />
			<g clipPath="url(#klub-inside)">
			<path d="M0 0h64v64H0Z" fill="url(#klub-blue)" />
			<path d="M7 0h9v64H7ZM27.5 0h9v64h-9ZM48 0h9v64h-9Z" fill="#fff" fillOpacity="0.92" />
			<path d="M32 0h32v64H32Z" fill="#000" fillOpacity="0.12" />
			</g>
			<circle cx="32" cy="33" r="15" fill="#0b1f55" fillOpacity="0.35" />
			<circle cx="32" cy="31.5" r="14" fill="url(#klub-ball)" />
			<path d="M32 25.500l6 4.3-2.3 7h-7.400l-2.3-7Z" fill="#16213d" />
			<path d="M32 25.500V18M38 29.800l7-2.300M35.7 36.800l4.3 6M28.3 36.800l-4.3 6M26 29.800l-7-2.3" stroke="#16213d" strokeWidth="1.6" />
			<path d="M27.5 18.3 32 21l4.5-2.700a14 14 0 0 0-9 0ZM45.7 28.500l-3-1 .4 5 2.8 1.500a14 14 0 0 0-.2-5.500ZM18.3 28.500l3-1-.4 5-2.8 1.500a14 14 0 0 1 .2-5.500ZM38 42l3.5-1.5-4.5 4ZM26 42l-3.5-1.5 4.5 4Z" fill="#16213d" />
			</g>
		</>
	),
};

export default function IconSender({ name }) {
	if (PHOTOS[name]) return <Image src={PHOTOS[name]} alt="" className="size-11 shrink-0 rounded-full" />;
	return (
		<svg viewBox="0 0 64 64" aria-hidden="true" className="size-11 shrink-0 overflow-hidden rounded-full">
			{LOGOS[name]}
		</svg>
	);
}
