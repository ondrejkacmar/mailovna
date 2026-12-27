"use client";

import { useEffect, useRef } from "react";
import LogoSend from "@/components/LogoSend";

// The mark over the closing heading. It's there from the start; once the visitor gets to it, its front envelope goes
// off and the next one steps up, the same as in the header on hover.
export default function EnvelopeSend() {
	const root = useRef(null);

	useEffect(() => {
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				root.current.firstElementChild.dataset.sending = "";
			},
			{ threshold: 1, rootMargin: "0px 0px -20% 0px" }
		);
		observer.observe(root.current);
		return () => observer.disconnect();
	}, []);

	return (
		<div ref={root} aria-hidden="true" className="[&>svg]:size-18">
			<LogoSend />
		</div>
	);
}
