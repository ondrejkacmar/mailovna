"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

const Step = createContext(0);
// A drawing starts as its top edge gets this far up the screen, however tall it is.
export const IN_VIEW = { rootMargin: "0px 0px -10% 0px" };
const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Plays a drawing step by step, once when it scrolls into view and again when a mouse comes over it. `steps` are the
// times, in ms, at which each step comes. At rest, without JavaScript and with reduced motion, it's on its last one.
// startsEmpty: for a drawing that replaces another, which would show its end for a moment before it plays.
export default function TilePlay({ as: Tag = "div", steps, canReplay = true, startsEmpty = false, ...props }) {
	const [step, setStep] = useState(() => (startsEmpty && !isStill() ? 0 : steps.length));
	const root = useRef(null);
	const timers = useRef([]);

	function play() {
		timers.current.forEach(clearTimeout);
		setStep(0);
		timers.current = steps.map((ms, index) => setTimeout(() => setStep(index + 1), ms));
	}

	const start = useRef(play);
	useEffect(() => {
		if (isStill()) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return setStep(0);
				observer.disconnect();
				start.current();
			},
			IN_VIEW,
		);
		observer.observe(root.current);
		return () => {
			observer.disconnect();
			timers.current.forEach(clearTimeout);
		};
	}, []);

	function replay(event) {
		if (event.pointerType !== "mouse" || step !== steps.length || isStill()) return;
		play();
	}

	return (
		<Step value={step}>
			<Tag ref={root} onPointerEnter={canReplay ? replay : undefined} {...props} />
		</Step>
	);
}

export function useStep() {
	return useContext(Step);
}
