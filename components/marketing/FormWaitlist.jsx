"use client";

import Link from "next/link";
import { startTransition, useActionState, useId, useRef, useState } from "react";
import { joinWaitlistAction, startWaitlist } from "@/app/(site)/waitlist/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const TOKEN_REUSE_MS = 60 * 60 * 1000;
const FAILED = { error: "Odeslání se nepovedlo. Zkuste to za chvíli znovu." };

// Like the newsletters' own form (components/FormSubscribe.jsx): the page is static, so a token is asked for once someone
// starts filling it in, and the signup goes once that token is old enough.
export default function FormWaitlist() {
	const id = useId();
	const [state, action, isPending] = useActionState(joinWaitlistAction, null);
	const [isWaiting, setIsWaiting] = useState(false);
	const [tokenError, setTokenError] = useState(null);
	const token = useRef(null);

	function prepare() {
		if (token.current && Date.now() - token.current.at < TOKEN_REUSE_MS) return token.current.ready;
		const ready = startWaitlist()
			.then((result) => ({ ...result, receivedAt: Date.now() }))
			.catch(() => FAILED);
		token.current = { ready, at: Date.now() };
		return ready;
	}

	async function submit(event) {
		event.preventDefault();
		const formData = new FormData(event.currentTarget);
		setTokenError(null);
		setIsWaiting(true);
		const prepared = await prepare();
		token.current = null;
		if (prepared.error) {
			setIsWaiting(false);
			setTokenError(prepared.error);
			return;
		}
		await new Promise((resolve) => setTimeout(resolve, Math.max(0, prepared.wait - (Date.now() - prepared.receivedAt))));
		formData.set("token", prepared.token);
		startTransition(() => {
			setIsWaiting(false);
			action(formData);
		});
	}

	if (state?.ok) {
		return (
			<div role="status" className="text-center">
				<p className="font-medium">Hotovo, jste na seznamu</p>
				<p className="mt-1 text-sm text-balance text-muted-foreground">Napíšeme vám, až registraci otevřeme. Do e-mailu jsme poslali odkaz, kterým se můžete kdykoli odhlásit.</p>
			</div>
		);
	}

	const error = tokenError ?? state?.error;
	const isBusy = isPending || isWaiting;
	// post: sent before the page's script runs, the address stays out of the URL.
	return (
		<form method="post" onSubmit={submit} onFocus={prepare}>
			<div aria-hidden="true" className="absolute -left-[9999px]">
				<input type="text" name="website" tabIndex={-1} autoComplete="off" />
			</div>
			<div className="flex flex-col gap-2 sm:flex-row">
				<Input
					type="email"
					name="email"
					required
					autoComplete="email"
					placeholder="vas@email.cz"
					aria-label="Váš e-mail"
					aria-invalid={Boolean(error)}
					aria-describedby={`${id}-note`}
					className="h-12 bg-background px-4 md:text-base"
				/>
				<Button type="submit" size="lg" disabled={isBusy} className="h-12 px-6 text-base">
					{isBusy ? "Odesílám…" : "Dejte mi vědět"}
				</Button>
			</div>
			<p id={`${id}-note`} role={error ? "alert" : undefined} className={`mt-3 text-center text-sm text-balance ${error ? "text-destructive" : "text-muted-foreground"}`}>
				{error ?? (
					<>
						Napíšeme, až otevřeme registraci, a občas pošleme novinku z příprav. Odhlásíte se kdykoli.{" "}
						<Link href="/ochrana-osobnich-udaju#waitlist" className="underline decoration-border underline-offset-4 transition-colors duration-150 hover:text-foreground">
							Jak s e-mailem zacházíme
						</Link>
					</>
				)}
			</p>
		</form>
	);
}
