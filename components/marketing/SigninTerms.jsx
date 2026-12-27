import Link from "next/link";
import { isCloud } from "@/lib/config";
import { START } from "@/lib/marketing/start";

const LINK = "text-foreground underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-foreground";

const OTHERS = {
	signin: { question: "Už účet máte?", href: "/signin", label: "Přihlaste se" },
	signup: { question: "Nemáte účet?", href: START.href, label: "Vyzkoušejte Mailovnu zdarma" },
};

// Under the sign-in form, which also signs up. Before sign-up opens, where to go instead.
export default function SigninTerms({ other = null }) {
	if (!isCloud()) {
		return (
			<p className="mt-6 text-sm text-muted-foreground">
				Nemáte účet?{" "}
				<Link href={START.href} className={LINK}>
					Začněte tady
				</Link>
			</p>
		);
	}
	return (
		<>
			{other && (
				<p className="mt-6 text-sm text-muted-foreground">
					{OTHERS[other].question}{" "}
					<Link href={OTHERS[other].href} className={LINK}>
						{OTHERS[other].label}
					</Link>
				</p>
			)}
			<p className="mt-6 text-xs leading-5 text-pretty text-muted-foreground">
				Založením účtu souhlasíte s{" "}
				<Link href="/obchodni-podminky" className={LINK}>
					obchodními podmínkami
				</Link>{" "}
				a{" "}
				<Link href="/dpa" className={LINK}>
					zpracovatelskou smlouvou
				</Link>
				. Přečtěte si, jak{" "}
				<Link href="/ochrana-osobnich-udaju" className={LINK}>
					chráníme vaše údaje
				</Link>
				.
			</p>
		</>
	);
}
