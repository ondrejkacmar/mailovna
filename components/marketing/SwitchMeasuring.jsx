"use client";

import { useSyncExternalStore } from "react";
import { MEASURING_PATH, isMeasuringOff } from "@/lib/marketing/analytics";

const subscribe = () => () => {};

// Turned off for one browser, by the operator for their own visits or by anyone who objects.
export default function SwitchMeasuring() {
	const isOff = useSyncExternalStore(subscribe, () => isMeasuringOff(document.cookie), () => false);
	return isOff ? (
		<>
			V tomto prohlížeči je měření vypnuté. <a href={`${MEASURING_PATH}?zapnout`}>Zapnout měření</a>
		</>
	) : (
		<a href={MEASURING_PATH}>Vypnout měření v tomto prohlížeči</a>
	);
}
