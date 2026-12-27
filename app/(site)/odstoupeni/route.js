import { permanentRedirect } from "next/navigation";

// The page's first address, before it was named in full.
export function GET() {
	permanentRedirect("/odstoupeni-od-smlouvy");
}
