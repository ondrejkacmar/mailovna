import Link from "next/link";
import FormWithdrawal from "@/components/marketing/FormWithdrawal";
import { getOperator } from "@/lib/marketing/operator";

export const metadata = {
	title: "Odstoupení od smlouvy",
	description: "Odstoupení od smlouvy o tarifu Mailovny do 14 dnů od objednávky.",
	alternates: { canonical: "/odstoupeni-od-smlouvy" },
	robots: { index: false, follow: true },
};

// The withdrawal button the Civil Code asks for (§ 1830a, from 1 January 2027): the footer, the terms and the order's email
// lead here, without signing in.
export default function WithdrawalPage() {
	const { email } = getOperator();
	return (
		<main className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
			<h1 className="font-display text-4xl leading-[1.08] font-[480] tracking-[-0.03em] text-balance sm:text-5xl">Odstoupení od smlouvy</h1>
			<p className="mt-4 leading-7 text-pretty text-muted-foreground">
				Jste-li spotřebitel, můžete od smlouvy o tarifu odstoupit do 14 dnů od objednávky bez udání důvodu. Vrátíme vám celou částku. Podrobnosti jsou v{" "}
				<Link href="/obchodni-podminky#withdrawal" className="text-foreground underline underline-offset-4">
					obchodních podmínkách
				</Link>
				.
			</p>
			<FormWithdrawal contact={email} />
		</main>
	);
}
