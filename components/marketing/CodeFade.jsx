import { highlightHtml } from "@/lib/highlight-html";

const SAMPLE = `<table width="100%">
  <tr>
    <td style="padding: 56px 24px">
      <h1 style="font-size: 40px">
        Degustace moravských vín
      </h1>
      <p>Čtvrtek od 18 hodin, Brno</p>
      <a href="https://…">Chci přijít</a>
    </td>
  </tr>
</table>`;
// The colors of the app's own HTML field (components/InputHtml.jsx).
const TOKEN_CLASSES = {
	punctuation: "text-zinc-400 dark:text-zinc-500",
	tag: "text-rose-600 dark:text-rose-400",
	attribute: "text-amber-700 dark:text-amber-300",
	value: "text-emerald-700 dark:text-emerald-400",
	property: "text-sky-700 dark:text-sky-300",
};

// A few lines of an email's HTML that fade out: a drawing, not something to read.
export default function CodeFade() {
	return (
		<pre aria-hidden="true" className="h-52 overflow-hidden mask-b-from-20% font-mono text-[13px] leading-6 sm:text-sm sm:leading-7">
			{highlightHtml(SAMPLE).map(({ type, text }, index) => (
				<span key={index} className={TOKEN_CLASSES[type]}>
					{text}
				</span>
			))}
		</pre>
	);
}
