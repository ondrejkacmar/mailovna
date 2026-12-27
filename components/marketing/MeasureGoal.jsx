"use client";

import { useEffect } from "react";
import { trackPixelGoal } from "@/lib/marketing/measure";

export default function MeasureGoal({ pixelId }) {
	useEffect(() => trackPixelGoal(pixelId), [pixelId]);
	return null;
}
