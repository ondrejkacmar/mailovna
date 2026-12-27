import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getOperator } from "@/lib/marketing/operator";

export const metadata = {
	title: "Kontakt",
	description: "Napište nám, když potřebujete poradit s Mailovnou, se zablokovaným účtem nebo s platbou.",
	alternates: { canonical: "/kontakt" },
};

// Where every "Chat with us" of the shared pages leads (siteExtensions.supportChatPath): there's no support chat.
export default function ContactPage() {
	const { name, email } = getOperator();
	return (
		<main className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
			<h1 className="font-display text-4xl leading-[1.08] font-[480] tracking-[-0.03em] text-balance sm:text-5xl">Napište nám</h1>
			<p className="mt-4 leading-7 text-pretty text-muted-foreground">
				Pište z adresy, se kterou se přihlašujete, ať váš účet najdeme. Na běžné otázky odpovídá{" "}
				<Link href="/help" className="text-foreground underline underline-offset-4">
					nápověda
				</Link>
				.
			</p>
			{email && (
				<Button asChild size="lg" className="mt-8">
					<a href={`mailto:${email}`}>{email}</a>
				</Button>
			)}
			{name && <p className="mt-10 text-sm leading-6 text-muted-foreground">Provozovatel: {name}</p>}
		</main>
	);
}
