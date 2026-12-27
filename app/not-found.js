import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Page not found" };

// Next.js's own page is in English only.
export default function NotFound() {
	return (
		<main className="grid min-h-[70dvh] place-items-center px-6 text-center">
			<div className="space-y-4">
				<h1 className="text-xl font-semibold">Page not found</h1>
				<p className="text-sm text-muted-foreground">The link may be old, or the address has a typo.</p>
				<Button asChild variant="outline">
					<Link href="/">Go to the start</Link>
				</Button>
			</div>
		</main>
	);
}
