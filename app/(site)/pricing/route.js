import { permanentRedirect } from "next/navigation";

// The help center links to MailCheap Cloud's pricing page. Ours is a part of the home page.
export function GET() {
	permanentRedirect("/#cenik");
}
