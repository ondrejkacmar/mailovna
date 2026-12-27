"use client";

import { useLayoutEffect, useRef } from "react";

const DURATION_MS = 250;

// A number that counts to its new value instead of jumping there.
export default function NumberTicker({ value, format, duration = DURATION_MS }) {
	const element = useRef(null);
	const shown = useRef(value);

	useLayoutEffect(() => {
		const from = shown.current;
		if (from === value) return;
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
			shown.current = value;
			return;
		}
		let frame;
		const start = performance.now();
		const draw = (now) => {
			const part = Math.min(1, Math.max(0, (now - start) / duration));
			shown.current = part === 1 ? value : from + (value - from) * (1 - (1 - part) ** 3);
			element.current.textContent = format(shown.current);
			if (part < 1) frame = requestAnimationFrame(draw);
		};
		draw(start);
		return () => cancelAnimationFrame(frame);
	}, [value, format, duration]);

	return <span ref={element}>{format(value)}</span>;
}
