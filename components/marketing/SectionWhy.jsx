// The page's one thought in words alone, between the assistants' black block and the prices: the headline says it, its
// answer drawn over with the same highlighter as the page's title, and the dark phrases tell the rest to whoever skims.
export default function SectionWhy() {
	return (
		<section className="mx-auto w-full max-w-(--site-width) px-4 pt-28 text-center sm:px-6 sm:pt-40 lg:px-8">
			<h2 className="font-display text-[2.4rem] leading-[1.1] font-[420] tracking-[-0.03em] text-balance sm:text-6xl sm:leading-[1.1] lg:text-[4rem]">
				Na sítích rozhoduje algoritmus.{" "}
				<span className="sm:block">
					<span className="-mx-[0.06em] bg-[linear-gradient(color-mix(in_oklab,var(--foreground)_14%,transparent)_0_0)] bg-[length:100%_0.36em] bg-[position:0_88%] bg-no-repeat px-[0.06em] whitespace-nowrap">V&nbsp;newsletteru vy.</span>
				</span>
			</h2>
			<p className="mx-auto mt-7 max-w-[46rem] text-xl leading-[1.5] text-pretty text-muted-foreground sm:mt-9 sm:text-2xl sm:leading-[1.5] sm:text-balance [&_strong]:font-medium [&_strong]:text-foreground">
				Příspěvek na síti uvidí jen část lidí, kteří vás sledují. E&#8209;mail pošlete <strong>každému, kdo se přihlásil</strong>, a&nbsp;to ve chvíli, kterou si vyberete. <strong>Seznam odběratelů zůstává váš</strong>: kdykoli si ho stáhnete, i&nbsp;kdybyste jednou přešli jinam.
			</p>
		</section>
	);
}
