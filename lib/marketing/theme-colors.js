// A newsletter theme's colors as custom properties, for drawings of it that follow the visitor's light or dark mode.
// Set the properties on an element and give it the classes, then use --site-background, --site-text, --site-accent and
// --site-on-accent inside.
export function getThemeColors({ id, lightColors, darkColors }) {
	return {
		"--light-background": lightColors.background,
		"--light-text": lightColors.text,
		"--light-accent": lightColors.accent,
		"--light-on-accent": id === "poster" ? lightColors.text : "#ffffff",
		"--dark-background": darkColors.background,
		"--dark-text": darkColors.text,
		"--dark-accent": darkColors.accent,
		"--dark-on-accent": darkColors.background,
	};
}

export const THEME_COLORS_CLASS =
	"[--site-background:var(--light-background)] [--site-text:var(--light-text)] [--site-accent:var(--light-accent)] [--site-on-accent:var(--light-on-accent)] dark:[--site-background:var(--dark-background)] dark:[--site-text:var(--dark-text)] dark:[--site-accent:var(--dark-accent)] dark:[--site-on-accent:var(--dark-on-accent)]";
