import { handle } from "../broker.js";

export function POST(request) {
	return handle(request);
}
