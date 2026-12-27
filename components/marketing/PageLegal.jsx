import { EFFECTIVE_FROM } from "@/lib/marketing/legal";

const TEXT =
	"[&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_table]:w-full [&_table]:min-w-[34rem] [&_table]:text-left [&_table]:text-sm [&_table]:leading-6 [&_td]:border-t [&_td]:border-border/70 [&_td]:py-3 [&_td]:pr-5 [&_td]:align-top [&_th]:pr-5 [&_th]:pb-3 [&_th]:font-medium [&_th]:text-foreground";

export const getLegalMetadata = ({ title, description, path }) => ({
	title,
	description,
	alternates: { canonical: path },
	...(!EFFECTIVE_FROM && { robots: { index: false, follow: true } }),
});

// draftNote: what a draft says at its top.
// effectiveFrom: a page that changed since the others.
export default function PageLegal({ title, effectiveFrom = EFFECTIVE_FROM, draftNote = "Návrh, který zatím neplatí.", children }) {
	return (
		<main className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
			<h1 className="font-display text-4xl leading-[1.08] font-[480] tracking-[-0.03em] text-balance sm:text-5xl">{title}</h1>
			<p className="mt-4 text-muted-foreground">{effectiveFrom ? `Platí od ${effectiveFrom}` : draftNote}</p>
			<div className={`leading-7 text-muted-foreground ${TEXT}`}>{children}</div>
		</main>
	);
}

export function SectionLegal({ id, title, children }) {
	return (
		<section id={id} className="scroll-mt-20 pt-10">
			<h2 className="text-lg font-semibold text-foreground">{title}</h2>
			{children}
		</section>
	);
}

// rows: the first is the header.
export function TableLegal({ rows: [header, ...rows] }) {
	return (
		<div className="mt-4 overflow-x-auto">
			<table>
				<thead>
					<tr>
						{header.map((cell) => (
							<th key={cell} scope="col">
								{cell}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map((row) => (
						<tr key={row[0] + row[1]}>
							{row.map((cell, index) => (
								<td key={header[index]}>{cell}</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
