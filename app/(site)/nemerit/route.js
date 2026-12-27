import { NextResponse } from "next/server";
import { getAppUrl } from "@/lib/config";
import { MEASURING_COOKIE } from "@/lib/marketing/analytics";

export const dynamic = "force-dynamic";

// Written by the server: Safari keeps a cookie written in the browser only for 7 days.
export function GET(request) {
	const isOn = new URL(request.url).searchParams.has("zapnout");
	const response = NextResponse.redirect(new URL("/ochrana-osobnich-udaju#cookies", getAppUrl()), 303);
	response.cookies.set(MEASURING_COOKIE, isOn ? "" : "off", { path: "/", maxAge: isOn ? 0 : 365 * 86_400, sameSite: "lax", secure: getAppUrl().startsWith("https:") });
	response.headers.set("Cache-Control", "no-store");
	response.headers.set("X-Robots-Tag", "noindex");
	return response;
}
