"use client";

import { useEffect } from "react";
import { MEASURING_PATH, isMeasuringOff } from "@/lib/marketing/analytics";

// An admin's browser stops being measured once they open the dashboard, on the public site too.
export default function SkipOwnVisits() {
	useEffect(() => {
		if (!isMeasuringOff(document.cookie)) fetch(MEASURING_PATH, { redirect: "manual" }).catch(() => {});
	}, []);
	return null;
}
