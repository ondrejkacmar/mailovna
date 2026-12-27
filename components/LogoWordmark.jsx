import Link from "next/link";
import LogoMailcheap from "@/components/LogoMailcheap";
import LogoSend from "@/components/LogoSend";
import { cn } from "@/lib/utils";

// canFly, or isAnimated outside the public header: the mark sends its envelope off on hover (LogoSend).
export default function LogoWordmark({ href, canFly, isAnimated = canFly, className, children }) {
	const Wordmark = href ? Link : "span";

	return (
		<Wordmark href={href} className={cn("flex items-center gap-2", className)}>
			{isAnimated ? <LogoSend /> : <LogoMailcheap />}
			<span className="text-[17px] font-semibold tracking-tight">Mailovna</span>
			{children}
		</Wordmark>
	);
}
