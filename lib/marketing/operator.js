import "server-only";
import { IS_OPEN } from "@/lib/marketing/start";
import { canSendPlatformEmail } from "@/lib/platform-email";

const isDevelopment = process.env.NODE_ENV === "development";

// Who runs Mailovna, as the law asks the site to say: name, IČO, address. From the environment, since the code is public.
export function getOperator() {
	return {
		name: process.env.MAILOVNA_OPERATOR?.trim() || (isDevelopment ? "[doplnit: jméno, IČO, sídlo]" : null),
		email: process.env.MAILOVNA_CONTACT_EMAIL?.trim() || (isDevelopment ? "[doplnit: kontaktní e-mail]" : null),
	};
}

// Until sign-up opens. Collecting emails takes someone answerable for them and a way to confirm them.
export function isWaitlistOpen() {
	const { name, email } = getOperator();
	return !IS_OPEN && Boolean(name && email) && (isDevelopment || canSendPlatformEmail());
}
