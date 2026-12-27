import { cn } from "@/lib/utils";

// children: after the label, like a menu's chevron.
export default function BadgeStatus({ status, label, className, children }) {
	const key = String(status ?? "").toLowerCase();

	return (
		<span
			className={cn(
				"inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full pr-2.5 pl-2 text-xs font-medium whitespace-nowrap text-foreground/80 shadow-border",
				className
			)}
		>
			<DotStatus status={key} />
			{label || statusLabel(key)}
			{children}
		</span>
	);
}

export function DotStatus({ status, className }) {
	return <span aria-hidden="true" className={cn("size-1.5 shrink-0 rounded-full", DOT_TONES[STATUS_TONES[status] || "gray"], className)} />;
}

export function statusLabel(status) {
	const text = STATUS_LABELS[status] ?? status.replaceAll("_", " ");
	return text.charAt(0).toUpperCase() + text.slice(1);
}

const DOT_TONES = {
	green: "bg-emerald-500",
	amber: "bg-amber-500",
	red: "bg-red-500",
	blue: "bg-sky-500",
	gray: "bg-zinc-400 dark:bg-zinc-500",
};

const STATUS_TONES = {
	active: "green",
	trialing: "green",
	past_due: "amber",
	incomplete: "amber",
	unpaid: "red",
	sent: "green",
	delivered: "green",
	success: "green",
	verified: "green",
	healthy: "green",
	scheduled: "blue",
	sending: "blue",
	queued: "blue",
	paused: "amber",
	pending: "amber",
	temporary_failure: "amber",
	probation: "amber",
	sandbox: "amber",
	bounced: "red",
	complained: "red",
	failed: "red",
	shutdown: "red",
	deleting: "red",
	blocked: "red",
};

const STATUS_LABELS = {
	active: "aktivní",
	trialing: "zkušební",
	past_due: "po splatnosti",
	incomplete: "nedokončeno",
	unpaid: "nezaplaceno",
	sent: "odesláno",
	delivered: "doručeno",
	success: "v pořádku",
	verified: "ověřeno",
	healthy: "v pořádku",
	scheduled: "naplánováno",
	sending: "odesílá se",
	queued: "ve frontě",
	paused: "pozastaveno",
	pending: "čeká",
	draft: "koncept",
	canceled: "zrušeno",
	unsubscribed: "odhlášený",
	dormant: "spící",
	temporary_failure: "dočasná chyba",
	probation: "na zkoušku",
	sandbox: "testovací režim",
	bounced: "nedoručitelný",
	complained: "stížnost",
	failed: "chyba",
	shutdown: "vypnuto",
	deleting: "maže se",
	no_plan: "bez tarifu",
	blocked: "blokováno",
};
