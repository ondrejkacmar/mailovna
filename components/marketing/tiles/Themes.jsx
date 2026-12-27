import { THEME_PRESETS } from "@/lib/themes";
import { getFont, getFontFaceCss, getFontStack } from "@/lib/theme-fonts";
import { THEME_COLORS_CLASS, getThemeColors } from "@/lib/marketing/theme-colors";
import { cn } from "@/lib/utils";
import StripThemes from "../StripThemes.jsx";
import { NEWSLETTER } from "./parts.jsx";
import styles from "./tile-play.module.css";

// The app's own themes passing by, in their own fonts and in the visitor's light or dark colors.
const find = (id) => THEME_PRESETS.find((theme) => theme.id === id);
const SHOWN = ["broadsheet", "midnight", "garden", "sunset", "poster", "typewriter"].map(find);
// No two reds or greens side by side, the last and the first included: they go round.
const ALL = ["broadsheet", "garden", "typewriter", "sunset", "mailovna", "midnight", "swiss", "poster"].map(find);
const RADII = { none: 0, small: 4, medium: 10, large: 16, full: 20 };
const BUTTON_RADII = { ...RADII, large: 99, full: 99 };

// isBand: every theme, across the window, to scroll through; otherwise a few, out of a tile's right side.
export default function Themes({ isBand }) {
	const themes = isBand ? ALL : SHOWN;
	const cards = (rounds) =>
		Array.from({ length: rounds }, (_, round) => (
			<div key={round} className="flex">
				{themes.map((theme) => (
					<Theme key={theme.id} theme={theme} />
				))}
			</div>
		));
	return (
		<>
			<style href={isBand ? "band-themes" : "tile-themes"} precedence="low">
				{getFontFaceCss(themes.flatMap(({ fonts }) => [getFont(fonts.heading), getFont(fonts.body)]))}
			</style>
			{isBand ? (
				<StripThemes>{cards(3)}</StripThemes>
			) : (
				<div className="-mr-6 overflow-hidden py-2 sm:-mr-8">
					<div className={cn("flex w-max", styles.pass)}>{cards(2)}</div>
				</div>
			)}
		</>
	);
}

function Theme({ theme }) {
	const heading = { fontFamily: getFontStack(getFont(theme.fonts.heading)), fontWeight: theme.headingWeight, letterSpacing: `${theme.tracking}em` };
	const button = { background: "var(--site-accent)", color: "var(--site-on-accent)", borderRadius: BUTTON_RADII[theme.radius] };
	const radius = RADII[theme.radius];
	return (
		<div data-theme-card style={getThemeColors(theme)} className={cn("mr-4 w-72 overflow-hidden rounded-2xl bg-card shadow-border", THEME_COLORS_CLASS)}>
			<div style={{ fontFamily: getFontStack(getFont(theme.fonts.body)) }} className="relative h-60 overflow-hidden bg-(--site-background) text-[10px] text-(--site-text)">
				<div className="flex h-9 items-center justify-between border-b border-(--site-text)/8 px-3.5">
					<span style={heading} className="text-[11px]">
						{NEWSLETTER}
					</span>
					<span style={button} className="px-2 py-1">
						Odebírat
					</span>
				</div>
				<div className="px-4 pt-5 text-center">
					<p style={heading} className="text-[23px] leading-7">
						{NEWSLETTER}
					</p>
					<p className="mt-1 opacity-65">Nové menu, akce a recepty z naší kuchyně</p>
					<p style={{ borderRadius: button.borderRadius }} className="mx-auto mt-3 flex w-40 items-center justify-between border border-(--site-text)/13 p-0.5 pl-2.5">
						<span className="opacity-50">vas@email.cz</span>
						<span style={button} className="px-2 py-1">
							Odebírat
						</span>
					</p>
				</div>
				<div className="absolute inset-x-3.5 bottom-0 grid h-9 grid-cols-3 gap-2.5">
					{[0, 1, 2].map((picture) => (
						<span key={picture} style={{ background: "linear-gradient(135deg, var(--site-accent), color-mix(in oklab, var(--site-accent) 35%, transparent))", borderRadius: `${radius}px ${radius}px 0 0` }} />
					))}
				</div>
				<div style={{ borderRadius: radius }} className="absolute right-3.5 bottom-3.5 w-32 bg-(--site-background) p-3 shadow-[0_0_0_1px_color-mix(in_oklab,var(--site-text)_10%,transparent),0_12px_24px_-6px_rgb(0_0_0/0.25)]">
					<p style={heading} className="text-xs">
						Tento týden
					</p>
					<p className="mt-2 h-1 rounded-full bg-(--site-text)/13" />
					<p className="mt-1 h-1 w-3/4 rounded-full bg-(--site-text)/13" />
					<p className="mt-2.5">
						<span style={button} className="px-2 py-1">
							Číst dál
						</span>
					</p>
				</div>
			</div>
			<p className="flex h-10 items-center justify-between px-4 text-[13px] font-medium">
				{theme.name}
				<span className="flex">
					{["bg-(--site-background)", "bg-(--site-text)", "bg-(--site-accent)"].map((color) => (
						<span key={color} className={cn("-ml-1.5 size-4 rounded-full ring-1 ring-foreground/15", color)} />
					))}
				</span>
			</p>
		</div>
	);
}
