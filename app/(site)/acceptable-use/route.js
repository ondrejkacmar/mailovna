import { permanentRedirect } from "next/navigation";

// The help center links to MailCheap Cloud's policy at this address. Ours is a part of the terms.
export function GET() {
	permanentRedirect("/obchodni-podminky#prohibited");
}
