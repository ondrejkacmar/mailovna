import { NextResponse } from "next/server";
import { getAppUrl } from "@/lib/config";
import { MEASURING_COOKIE } from "@/lib/marketing/analytics";
import { turnMeasuringOff } from "@/lib/marketing/own-visits";

export const dynamic = "force-dynamic";

export function GET(request) {
	const isOn = new URL(request.url).searchParams.has("zapnout");
	const response = NextResponse.redirect(new URL("/ochrana-osobnich-udaju#cookies", getAppUrl()), 303);
	if (isOn) response.cookies.set(MEASURING_COOKIE, "", { path: "/", maxAge: 0 });
	else turnMeasuringOff(response);
	response.headers.set("Cache-Control", "no-store");
	response.headers.set("X-Robots-Tag", "noindex");
	return response;
}
