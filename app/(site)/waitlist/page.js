import { leaveWaitlistAction } from "@/app/(site)/waitlist/actions";
import { Button } from "@/components/ui/button";
import { findWaitlistSignup } from "@/lib/marketing/waitlist";

// The address carries the link's token. same-origin, not no-referrer: the form's post keeps its Origin.
export const metadata = {
	title: "Seznam zájemců",
	robots: { index: false, follow: false },
	referrer: "same-origin",
};

// Opening the link changes nothing, as mail scanners open links too: the button does.
export default async function WaitlistPage({ searchParams }) {
	const { token, status } = await searchParams;
	const signup = typeof token === "string" ? await findWaitlistSignup(token) : null;
	const { title, text } = getMessage(signup, status);

	return (
		<main className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
			<h1 className="font-display text-4xl leading-[1.08] font-[480] tracking-[-0.03em] text-balance sm:text-5xl">{title}</h1>
			<p className="mt-4 text-muted-foreground">{text}</p>
			{signup && (
				<form action={leaveWaitlistAction} className="mt-8">
					<input type="hidden" name="token" value={token} />
					<Button type="submit" size="lg">
						Smazat e-mail ze seznamu
					</Button>
				</form>
			)}
		</main>
	);
}

function getMessage(signup, status) {
	if (signup) return { title: "Jste na seznamu zájemců", text: "Napíšeme vám, až registraci otevřeme. Pokud o to nestojíte, svůj e-mail tu smažete." };
	if (status === "deleted") return { title: "Adresu jsme smazali", text: "Už vám nic nepošleme." };
	return { title: "Odkaz už neplatí", text: "Adresa na seznamu není, nebo se odkaz nezkopíroval celý. Zapsat se můžete znovu přes tlačítko Začít." };
}
