import Link from "next/link";
import { redirect } from "next/navigation";
import FormWaitlist from "@/components/marketing/FormWaitlist";
import { isWaitlistOpen } from "@/lib/marketing/operator";
import { IS_OPEN, START } from "@/lib/marketing/start";

export const metadata = {
	title: "Začít",
	robots: { index: false, follow: false },
};

// Where "Začít" leads while sign-up is closed (lib/marketing/start.js).
export default function StartPage() {
	if (IS_OPEN) redirect(START.href);

	return (
		<main className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-32">
			<h1 className="font-display text-[2.6rem] leading-[1.05] font-[520] tracking-[-0.035em] text-balance sm:text-6xl">Začněte s&nbsp;Mailovnou</h1>
			<p className="mt-6 text-lg leading-8 text-balance text-muted-foreground">Mailovnu teprve připravujeme a nové účty zatím neotevíráme. Nechte nám e&#8209;mail a napíšeme vám, až si účet založíte.</p>
			{isWaitlistOpen() && (
				<div className="mt-8 w-full max-w-md">
					<FormWaitlist />
				</div>
			)}
			<p className="mt-10 text-sm text-muted-foreground">
				Už účet máte?{" "}
				<Link href="/signin" className="font-medium text-foreground underline decoration-border underline-offset-4">
					Přihlaste se
				</Link>
			</p>
		</main>
	);
}
