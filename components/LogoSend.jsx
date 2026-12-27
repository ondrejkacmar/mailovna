"use client";

import { useEffect, useId, useRef } from "react";
import { LOGO_SHADE, LOGO_VIEWBOX } from "@/components/LogoMailcheap";
import styles from "./logo-send.module.css";

// LogoWordmark's mark when it moves: each time a mouse enters the wordmark, the front envelope flies off, the one lying
// under it is uncovered and takes its place, and another slides out from behind. Both are whole envelopes here, cut
// where the one in front covers them, so nothing has to fade in. It ends as it began: removing data-sending shows no jump.
// Same geometry as LOGO_FACETS.
const ENVELOPE = { x: 4, y: 12, width: 34, height: 29, rx: 4.5 };
const COVERED = { x: 0.6, y: 8.6, width: 40.8, height: 35.8, rx: 7.5 };
const FOLD = "M-1 12.6 21 30.2 43 12.6";
const CANVAS = { x: -40, y: -40, width: 140, height: 140 };

export default function LogoSend() {
	const ref = useRef(null);
	const id = useId();

	useEffect(() => {
		const mark = ref.current;
		const wordmark = mark.parentElement;
		const onPointerEnter = ({ pointerType }) => {
			if (pointerType === "mouse") mark.dataset.sending = "";
		};
		// The queue's is the longest animation.
		const onAnimationEnd = ({ target }) => {
			if (target === mark.querySelector("[data-queue]")) delete mark.dataset.sending;
		};
		wordmark.addEventListener("pointerenter", onPointerEnter);
		mark.addEventListener("animationend", onAnimationEnd);
		return () => {
			wordmark.removeEventListener("pointerenter", onPointerEnter);
			mark.removeEventListener("animationend", onAnimationEnd);
		};
	}, []);

	return (
		<svg ref={ref} viewBox={LOGO_VIEWBOX} aria-hidden="true" fill="currentColor" className={`size-6 shrink-0 text-foreground ${styles.mark}`}>
			<defs>
				<mask id={`${id}rest`} maskUnits="userSpaceOnUse" {...CANVAS}>
					<rect {...CANVAS} fill="#fff" />
					<rect {...COVERED} fill="#000" />
				</mask>
				<mask id={`${id}under`} maskUnits="userSpaceOnUse" {...CANVAS}>
					<rect {...CANVAS} fill="#fff" />
					<rect {...COVERED} fill="#000" className={styles.front} />
				</mask>
				<mask id={`${id}fold`} maskUnits="userSpaceOnUse" {...CANVAS}>
					<rect {...CANVAS} fill="#fff" />
					<path d={FOLD} fill="none" stroke="#000" strokeWidth="3.6" />
				</mask>
				<mask id={`${id}opening`} maskUnits="userSpaceOnUse" {...CANVAS}>
					<rect {...CANVAS} fill="#fff" />
					<path d={FOLD} fill="none" stroke="#000" strokeWidth="3.6" className={styles.fold} />
				</mask>
			</defs>
			<g mask={`url(#${id}rest)`}>
				<rect {...ENVELOPE} data-queue="" opacity={LOGO_SHADE} className={styles.queue} />
			</g>
			<g mask={`url(#${id}under)`}>
				<g className={styles.next}>
					<rect {...ENVELOPE} mask={`url(#${id}opening)`} />
				</g>
			</g>
			<g className={styles.front}>
				<rect {...ENVELOPE} mask={`url(#${id}fold)`} />
			</g>
		</svg>
	);
}
