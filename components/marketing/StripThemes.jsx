"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const ROUNDS = 3; // As many as tiles/Themes.jsx gives it.
const SPEED = 27; // Pixels a second.
const REST_MS = 1800;
const CARDS_A_CLICK = 2;

// A strip that moves on its own and can be scrolled: it waits while someone scrolls it or points at it, then goes on.
// children: ROUNDS copies of the same cards. It rests in the middle one, so there's always more on both sides.
export default function StripThemes({ children }) {
	const stripRef = useRef(null);
	const restUntil = useRef(0);

	useEffect(() => {
		const strip = stripRef.current;
		const isStill = window.matchMedia("(prefers-reduced-motion: reduce)");
		let position = strip.scrollWidth / ROUNDS;
		let isPointedAt = false;
		let isTouched = false;
		let last = 0;
		let request;
		strip.scrollLeft = position;

		const rest = () => (restUntil.current = performance.now() + REST_MS);
		// Every move the frames below didn't make is the visitor's, momentum included.
		const onScroll = () => {
			if (Math.abs(strip.scrollLeft - position) < 2) return;
			position = strip.scrollLeft;
			rest();
		};
		const onEnter = (event) => (isPointedAt = event.pointerType === "mouse");
		const onLeave = () => (isPointedAt = false);
		const onTouch = () => (isTouched = true);
		const onRelease = () => {
			isTouched = false;
			rest();
		};
		function move(now) {
			const passed = Math.min(now - last, 100);
			last = now;
			request = requestAnimationFrame(move);
			if (isTouched || now < restUntil.current) return;
			const round = strip.scrollWidth / ROUNDS;
			let next = position;
			if (!isPointedAt && !isStill.matches) next += (SPEED * passed) / 1000;
			if (next >= round * 2) next -= round;
			else if (next < round) next += round;
			if (next === position) return;
			// Kept apart from scrollLeft, which some browsers round to whole pixels.
			position = next;
			strip.scrollLeft = next;
		}
		const observer = new IntersectionObserver(([{ isIntersecting }]) => {
			cancelAnimationFrame(request);
			last = performance.now();
			if (isIntersecting) request = requestAnimationFrame(move);
		});

		observer.observe(strip);
		strip.addEventListener("scroll", onScroll, { passive: true });
		strip.addEventListener("pointerenter", onEnter);
		strip.addEventListener("pointerleave", onLeave);
		strip.addEventListener("touchstart", onTouch, { passive: true });
		strip.addEventListener("touchend", onRelease);
		strip.addEventListener("touchcancel", onRelease);
		return () => {
			observer.disconnect();
			cancelAnimationFrame(request);
			strip.removeEventListener("scroll", onScroll);
			strip.removeEventListener("pointerenter", onEnter);
			strip.removeEventListener("pointerleave", onLeave);
			strip.removeEventListener("touchstart", onTouch);
			strip.removeEventListener("touchend", onRelease);
			strip.removeEventListener("touchcancel", onRelease);
		};
	}, []);

	function step(direction) {
		const strip = stripRef.current;
		const card = strip.querySelector("[data-theme-card]");
		const width = card.nextElementSibling.offsetLeft - card.offsetLeft;
		restUntil.current = performance.now() + REST_MS;
		strip.scrollBy({ left: direction * width * CARDS_A_CLICK, behavior: "smooth" });
	}

	return (
		<>
			<div
				ref={stripRef}
				role="region"
				aria-label="Ukázky vzhledů"
				tabIndex={0}
				className="overflow-x-auto overscroll-x-contain py-2 outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:[zoom:1.3] [&::-webkit-scrollbar]:hidden"
			>
				<div aria-hidden="true" className="flex w-max">
					{children}
				</div>
			</div>
			<div className="mt-5 flex justify-center gap-2">
				<Button variant="outline" size="icon" aria-label="Předchozí vzhledy" onClick={() => step(-1)} className="size-10 rounded-full">
					<ArrowLeft />
				</Button>
				<Button variant="outline" size="icon" aria-label="Další vzhledy" onClick={() => step(1)} className="size-10 rounded-full">
					<ArrowRight />
				</Button>
			</div>
		</>
	);
}
