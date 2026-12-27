"use client";

import PhoneMail from "./PhoneMail.jsx";
import { useStep } from "./TilePlay.jsx";

export default function Phone() {
	const step = useStep();
	return <PhoneMail hasMail={step >= 1} isOpen={step >= 2} className="mx-auto h-[330px] w-62 max-w-full" />;
}
