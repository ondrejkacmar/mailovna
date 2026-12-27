import { requireAdmin } from "@/lib/auth";
import { getWaitlistCsv } from "@/lib/marketing/waitlist";

// The addresses of who's waiting for sign-up to open, as a file the contacts import reads.
export async function GET() {
	await requireAdmin();
	return new Response(await getWaitlistCsv(), {
		headers: {
			"content-type": "text/csv; charset=utf-8",
			"content-disposition": 'attachment; filename="mailovna-zajemci.csv"',
			"cache-control": "private, no-store",
		},
	});
}
