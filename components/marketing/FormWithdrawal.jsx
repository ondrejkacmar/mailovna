"use client";

import { useActionState } from "react";
import { withdrawAction } from "@/app/(site)/odstoupeni-od-smlouvy/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const FIELDS = [
	{ name: "name", label: "Jméno a příjmení", autoComplete: "name", maxLength: 120 },
	{ name: "email", label: "E-mail účtu", note: "Pošleme na něj potvrzení.", type: "email", autoComplete: "email", maxLength: 254 },
	{ name: "contract", label: "Smlouva", note: "Stačí tarif nebo datum objednávky.", placeholder: "Tarif Start, objednáno 5. 1. 2027", maxLength: 300 },
];

export default function FormWithdrawal({ contact }) {
	const [state, action, isPending] = useActionState(withdrawAction, null);
	if (state?.ok) {
		return (
			<div role="status" className="mt-10 border-t border-border pt-6">
				<p className="font-medium">Odstoupení jsme přijali</p>
				<p className="mt-1 leading-7 text-muted-foreground">
					Odesláno {state.sentAt}. Potvrzení jsme poslali na {state.email}.
				</p>
			</div>
		);
	}
	return (
		<form action={action} className="mt-10 flex flex-col gap-6 border-t border-border pt-8">
			<div aria-hidden="true" className="absolute -left-[9999px]">
				<input type="text" name="website" tabIndex={-1} autoComplete="off" />
			</div>
			{FIELDS.map(({ name, label, note, ...field }) => (
				<div key={name} className="flex flex-col gap-2">
					<Label htmlFor={`withdrawal-${name}`}>{label}</Label>
					<Input id={`withdrawal-${name}`} name={name} required defaultValue={state?.values?.[name]} aria-describedby={note && `withdrawal-${name}-note`} className="h-11" {...field} />
					{note && (
						<p id={`withdrawal-${name}-note`} className="text-sm text-muted-foreground">
							{note}
						</p>
					)}
				</div>
			))}
			<p className="leading-7">Odstupuji od smlouvy o tarifu Mailovny.</p>
			{state?.error && (
				<p role="alert" className="text-sm text-destructive">
					{state.error} {contact && <a href={`mailto:${contact}`} className="underline underline-offset-4">{contact}</a>}
				</p>
			)}
			<Button type="submit" size="lg" disabled={isPending} className="h-11 self-start px-5">
				{isPending ? "Odesílám…" : "Potvrdit odstoupení od smlouvy"}
			</Button>
		</form>
	);
}
