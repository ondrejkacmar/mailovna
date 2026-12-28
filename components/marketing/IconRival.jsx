import IconBrand from "@/components/IconBrand";
import { LOGO_FACETS, LOGO_SHADE, LOGO_VIEWBOX } from "@/components/LogoMailcheap";
import { cn } from "@/lib/utils";

// The compared services' own symbols, unchanged, each on a white tile. They're their owners' trademarks, here only to
// name the service, next to its name or, in the headline, the services the prices compare.
const MARKS = {
	Ecomail: (
		<svg x="4.5" y="4.5" width="23" height="23" viewBox="0 0 34 34">
			<path d="M0.632812 5.6118C1.01406 5.23195 1.53455 5 2.10808 5H31.8885C32.4654 5 32.9892 5.23531 33.3704 5.61852L16.9038 20.2278L0.632812 5.6118Z" fill="#3D942F" />
			<path d="M0 7.13942V25.8632C0 27.0431 0.944831 28.0012 2.10847 28.0012H25.5535L0.633203 5.61328C0.242009 5.99986 0 6.54107 0 7.13942Z" fill="#A6E61F" />
			<path d="M33.9994 25.8623V7.13856C33.9994 6.54356 33.7607 6.00572 33.3728 5.61914L16.9062 20.2284L25.5556 28.0003H31.891C33.0546 28.0003 33.9994 27.0422 33.9994 25.8623Z" fill="#59BC1C" />
		</svg>
	),
	SmartEmailing: (
		<svg x="7" y="7" width="18" height="18" viewBox="0 0 192 192">
			<path d="M0 0H84V30H30V84H0ZM108 0H192V84H162V30H108ZM0 108H30V162H84V192H0ZM162 108H192V192H108V162H162Z" fill="#48A035" />
		</svg>
	),
	"Emailkampane.cz": (
		<svg x="5" y="8" width="22" height="16" viewBox="462 0 338 231" fill="#00AEE7">
			<path d="M770.4 0H491.6C475.3 0 462 13.5 462 30v171c0 16.5 13.3 30 29.6 30h278.8c16.3 0 29.6-13.5 29.6-30V30c0-16.5-13.3-30-29.6-30m9.2 200.8c0 5.2-4.2 9.5-9.4 9.5H493.4c-5.2 0-9.5-4.2-9.5-9.5V30.7c0-5.2 4.3-9.5 9.5-9.5h276.8c5.2 0 9.4 4.3 9.4 9.5z" />
			<path d="M705.8 108c5.5-5.5 10.6-10.9 16-16.4 4.8-4.8 11.4-11.6 15.7-16.7 4.4-5.2 10.6-12.3 15.4-17.1 2.8-2.7 13.8-14.4 13.8-18.3v-3c0-4.7-5.4-9.1-10.5-9.1s-7.2 2.9-9.5 5.7c-2.2 2.6-5 5.2-7.1 7.8-3.8 4.8-9.9 11.5-14.2 15.9-4.7 4.6-10.1 10.6-14.5 15.5-4.8 5.3-9.5 10.2-14.5 15.2l-15 15c-4.3 4.3-10.6 10.9-15.2 14.5-5.7 4.4-27.9 24.9-34.9 24.9h-1c-6.8 0-30.3-20.2-35.7-24.7-10.4-8.8-21.2-19.9-30.9-29.6-10.1-10.1-19.4-21.1-29.4-31.1-4.3-4.2-10.7-11.3-14.4-16-2.1-2.6-5.2-5.4-7.2-8-2-2.8-5-5.1-9.8-5.1s-9.8 4.7-9.8 9.8v1.7c0 4.3 3.8 8.1 6.2 10.4 2.6 2.6 4.9 6 7.6 8.6 1.8 1.8 6.5 6.8 7.9 8.7 2 2.7 5.4 5.6 7.7 8.5 4.2 5.4 12.1 11.6 15.9 16.8 3 4.1 12 12.2 16.1 16.3 12.7 12.7 54.7 55 75.4 55h1.4c20.8 0 61.7-42.3 74.6-55.1" />
			<path d="M503.9 201.5c4.7 0 7.6-3.7 10.1-6.2 13.5-13.2 27-26.3 40.4-39.7 5.8-5.8 14.3-11.6 14.4-20 0-4.3-5.3-9.1-10.1-9.1-7.5 0-14.4 9.5-18.7 13.8-10.7 10.8-21.8 21.2-32.6 31.9-5.4 5.4-14.3 11-14.3 19.5s5 9.8 10.1 9.8z" />
			<path d="M691.4 137.1c0 6.5 9.9 13.8 13.9 17.8 10.6 10.6 21.5 20.8 32.1 31.4 3.2 3.2 12.6 13.9 17.5 13.9h3c3.8 0 8.8-4.9 8.8-8.4v-2.7c0-6-10.6-14.1-14.3-17.8-13.3-13.3-27.1-26.1-40.4-39.3-2.7-2.7-4.9-5.7-10.2-5.7-6 0-10.5 4.7-10.5 10.8" />
		</svg>
	),
	Mailovna: (
		<svg x="6" y="6" width="20" height="20" viewBox={LOGO_VIEWBOX}>
			<path d={LOGO_FACETS.upper} fill="#fff" />
			<path d={LOGO_FACETS.lower} fill="#fff" fillOpacity={LOGO_SHADE} />
		</svg>
	),
};

// The Czech texts name these services where the English ones name beehiiv and others, in lowercase for the welcome form.
export function findRival(brand) {
	return Object.keys(MARKS).find((name) => name !== "Mailovna" && name.toLowerCase() === brand.toLowerCase());
}

export default function IconRival({ name, className }) {
	// The app has its icon already, for the import.
	if (name === "Mailchimp") return <IconBrand brand="mailchimp" className={cn("inline size-7", className)} />;
	return (
		<svg viewBox="0 0 32 32" aria-hidden="true" className={cn("inline size-7 shrink-0", className)}>
			<rect x="0.5" y="0.5" width="31" height="31" rx="7.5" fill={name === "Mailovna" ? "#0a0a0a" : "#fff"} stroke={name === "Mailovna" ? "#fff" : "#000"} strokeOpacity="0.12" />
			{MARKS[name]}
		</svg>
	);
}

export function LogoPlate({ name, className }) {
	return (
		<span className={cn("inline-flex items-center gap-2.5 text-[15px] font-semibold tracking-tight whitespace-nowrap", className)}>
			<IconRival name={name} />
			{name}
		</span>
	);
}
