import { cn } from "@/lib/utils";

// Mailovna's mark: an envelope with the next one behind it. Two shapes, so the share images and icons can draw them
// too: upper is the envelope in front, lower what shows of the one behind, lighter. At 24 px the edges fall on whole
// pixels.
export const LOGO_VIEWBOX = "0 0 48 48";
export const LOGO_FACETS = {
	upper: "M4.41 14.63A4.5 4.5 0 0 1 8.5 12H33.5A4.5 4.5 0 0 1 37.59 14.63L21 27.9ZM4 18.9L21 32.5 38 18.9V36.5A4.5 4.5 0 0 1 33.5 41H8.5A4.5 4.5 0 0 1 4 36.5Z",
	lower: "M15.5 5H40.5A4.5 4.5 0 0 1 45 9.5V29.5A4.5 4.5 0 0 1 41.4 33.91V16.1A7.5 7.5 0 0 0 33.9 8.6H11.09A4.5 4.5 0 0 1 15.5 5Z",
};
export const LOGO_SHADE = 0.45;

export default function LogoMailcheap({ className }) {
	return (
		<svg viewBox={LOGO_VIEWBOX} aria-hidden="true" className={cn("size-6 shrink-0 text-foreground", className)}>
			<path d={LOGO_FACETS.upper} fill="currentColor" />
			<path d={LOGO_FACETS.lower} fill="currentColor" fillOpacity={LOGO_SHADE} />
		</svg>
	);
}
