import Link from "next/link";
import { isWaitlistOpen } from "@/lib/marketing/operator";
import { IS_OPEN, START_PATH } from "@/lib/marketing/start";
import styles from "./site-topbar.module.css";

// Says the service isn't open yet, above the header until sign-up opens. It scrolls away with the page: only the header
// stays, so the pages' anchors keep their offsets.
export default function SiteTopbar() {
	if (IS_OPEN) return null;

	return (
		<aside aria-label="Oznámení" className={`${styles.bar} bg-foreground px-4 py-2.5 text-center text-[13px] leading-5 text-balance text-background sm:text-sm dark:bg-muted dark:text-foreground`}>
			Mailovna se teprve připravuje.{" "}
			{isWaitlistOpen() && (
				<Link href={START_PATH} className="font-medium max-[359px]:block whitespace-nowrap underline decoration-current/40 underline-offset-4 transition-colors duration-150 hover:decoration-current">
					Dejte mi vědět, až začnete
				</Link>
			)}
		</aside>
	);
}
