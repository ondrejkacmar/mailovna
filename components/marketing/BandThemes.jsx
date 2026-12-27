import Link from "next/link";
import { getHelpHref } from "@/lib/help";
import CodeFade from "./CodeFade.jsx";
import Themes from "./tiles/Themes.jsx";

const LINK = "rounded-sm font-medium text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground";

// The app's themes going by, from one edge of the window to the other: the page's one stretch of color. Under them, the
// owner's own HTML: the editor takes blocks of it, a whole HTML email comes in only through the API or an assistant.
export default function BandThemes({ headingClassName }) {
	return (
		<section id="vzhledy" className="scroll-mt-14 overflow-hidden pt-28 sm:pt-36">
			<div className="mx-auto max-w-2xl px-4 text-center">
				<h2 className={headingClassName}>Vyberte si vzhled, nebo použijte vlastní</h2>
				<p className="mt-4 text-balance text-muted-foreground">
					Osm vzhledů pro web i&nbsp;e&#8209;maily. U&nbsp;každého si{" "}
					<Link href={getHelpHref("design", "customize")} className={LINK}>
						upravíte barvy, tvary a&nbsp;písma
					</Link>
					.
				</p>
			</div>
			<div className="mt-10 sm:mt-14">
				<Themes isBand />
			</div>
			<div className="mx-auto mt-14 grid w-full max-w-4xl gap-x-16 gap-y-6 px-4 sm:mt-20 sm:px-6 md:grid-cols-2 md:items-center">
				<div>
					<h3 className="text-lg font-semibold tracking-tight">Umí i&nbsp;vlastní HTML</h3>
					<p className="mt-1 text-pretty text-muted-foreground">
						Blok HTML vložíte přímo v&nbsp;editoru. Celou šablonu nahraje váš AI asistent nebo ji pošlete přes API.{" "}
						<Link href={getHelpHref("writing", "html")} className={LINK}>
							Jak&nbsp;na&nbsp;to
						</Link>
					</p>
				</div>
				<CodeFade />
			</div>
		</section>
	);
}
