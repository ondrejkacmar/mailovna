import { readFile } from "node:fs/promises";
import { join } from "node:path";

// One picture for every public page: the homepage's headline, photographed as scripts/mailovna/intro-video/README.md says.
export const alt = "Mailovna: rozesílejte newsletter snadno a rychle";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
	return new Response(await readFile(join(process.cwd(), "assets/share.png")), { headers: { "content-type": contentType } });
}
