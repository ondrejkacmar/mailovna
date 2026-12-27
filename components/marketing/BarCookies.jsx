"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { COOKIE_SETTINGS_HREF } from "@/lib/marketing/analytics";
import { answerConsent, askAgain, getConsent, isAskedAgain, shouldAsk, subscribeToConsent } from "@/lib/marketing/measure";

const PURPOSES = {
	analytics: { title: "Měření návštěvnosti", text: "Pozná, že jste tu znovu, a ukáže nám, co na webu funguje." },
	ads: { title: "Reklama", text: "Meta podle ní měří a cílí reklamu na Facebooku a Instagramu." },
};

// Refusing takes one click, like agreeing: two buttons of one size, side by side. With analytics and ads both on, each can be allowed on
// its own. The footer's link brings the bar back.
export default function BarCookies({ posthogKey, hasAds }) {
	const purposes = [posthogKey && "analytics", hasAds && "ads"].filter(Boolean);
	const isOpen = useSyncExternalStore(subscribeToConsent, () => shouldAsk(purposes), () => false);

	useEffect(() => {
		const onClick = (event) => {
			if (!event.target.closest?.(`a[href="${COOKIE_SETTINGS_HREF}"]`)) return;
			event.preventDefault();
			askAgain();
		};
		document.addEventListener("click", onClick);
		return () => document.removeEventListener("click", onClick);
	}, []);

	return isOpen && <Bar purposes={purposes} onAnswer={(consent) => answerConsent(consent, { posthogKey })} />;
}

function Bar({ purposes, onAnswer }) {
	const canChoose = purposes.length > 1;
	const [isChoosing, setIsChoosing] = useState(() => canChoose && isAskedAgain());
	const answerAll = (isAllowed) => onAnswer(Object.fromEntries(purposes.map((purpose) => [purpose, isAllowed])));

	return (
		<section
			aria-label="Cookies"
			className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex max-h-[calc(100dvh-1.5rem)] animate-enter flex-col gap-3 overflow-y-auto rounded-2xl bg-card p-4 text-card-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_16px_40px_-12px_rgb(0_0_0/0.25)] sm:right-auto sm:left-5 sm:bottom-5 sm:w-96 dark:shadow-border"
		>
			{isChoosing ? (
				<Choice purposes={purposes} onAnswer={onAnswer} />
			) : (
				<>
					<p className="text-sm text-pretty text-muted-foreground">
						S vaším souhlasem použijeme cookies k {purposes.map((purpose) => ({ analytics: "měření návštěvnosti", ads: "reklamě" })[purpose]).join(" a k ")}. Web funguje stejně i bez nich.{" "}
						<LinkMore />
					</p>
					<div className={canChoose ? "grid grid-cols-3 gap-2" : "grid grid-cols-2 gap-2"}>
						<Button variant="secondary" size="lg" className="px-2" onClick={() => answerAll(false)}>
							Odmítnout
						</Button>
						{canChoose && (
							<Button variant="secondary" size="lg" className="px-2" onClick={() => setIsChoosing(true)}>
								Nastavit
							</Button>
						)}
						<Button size="lg" className="px-2" onClick={() => answerAll(true)}>
							Povolit
						</Button>
					</div>
				</>
			)}
		</section>
	);
}

// Off until the visitor turns it on, or as they left it.
function Choice({ purposes, onAnswer }) {
	const [consent, setConsent] = useState(() => {
		const before = getConsent();
		return Object.fromEntries(purposes.map((purpose) => [purpose, before?.[purpose] ?? false]));
	});

	return (
		<>
			<p className="text-sm text-pretty text-muted-foreground">
				Nutné cookies, třeba pro přihlášení, jsou zapnuté vždy. <LinkMore />
			</p>
			{purposes.map((purpose) => (
				<label key={purpose} htmlFor={`cookies-${purpose}`} className="flex cursor-pointer items-start justify-between gap-4 py-1">
					<span className="text-sm">
						<span className="font-medium">{PURPOSES[purpose].title}</span>
						<span id={`cookies-${purpose}-text`} className="mt-0.5 block text-pretty text-muted-foreground">
							{PURPOSES[purpose].text}
						</span>
					</span>
					<Switch
						id={`cookies-${purpose}`}
						aria-label={PURPOSES[purpose].title}
						aria-describedby={`cookies-${purpose}-text`}
						checked={consent[purpose]}
						onCheckedChange={(isAllowed) => setConsent({ ...consent, [purpose]: isAllowed })}
						className="mt-0.5"
					/>
				</label>
			))}
			<Button variant="secondary" size="lg" onClick={() => onAnswer(consent)}>
				Uložit výběr
			</Button>
		</>
	);
}

function LinkMore() {
	return (
		<Link href="/ochrana-osobnich-udaju#cookies" className="whitespace-nowrap text-foreground underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-foreground">
			Více o cookies
		</Link>
	);
}
