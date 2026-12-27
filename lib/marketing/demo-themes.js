import { getFont, getFontStack } from "@/lib/theme-fonts";
import { THEME_PRESETS } from "@/lib/themes";
import { getThemeColors } from "./theme-colors.js";

const RADII = { none: 0, medium: 8, large: 99 };

// The themes the homepage's drawn website turns through, in the visitor's light or dark colors. Worked out on the server,
// so the client doesn't download every theme and font. The fonts' own CSS comes with the themes tile (tiles/Themes.jsx).
export const DEMO_THEMES = ["mailovna", "broadsheet", "midnight"].map((id) => {
	const theme = THEME_PRESETS.find((preset) => preset.id === id);
	const { name, fonts, headingWeight, tracking, radius } = theme;
	return {
		id,
		name,
		heading: { fontFamily: getFontStack(getFont(fonts.heading)), fontWeight: headingWeight, letterSpacing: `${tracking}em` },
		site: {
			fontFamily: getFontStack(getFont(fonts.body)),
			...getThemeColors(theme),
			"--button-radius": `${RADII[radius]}px`,
			"--image-radius": `${Math.min(RADII[radius], 14)}px`,
		},
	};
});
