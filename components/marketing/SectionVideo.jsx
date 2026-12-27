"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

// On the CDN, in the S3 bucket's marketing folder, named after their contents: a new take gets a new name.
const VIDEOS = {
	light: "https://cdn.mailovna.cz/marketing/intro-light-3a540435.mp4",
	dark: "https://cdn.mailovna.cz/marketing/intro-dark-9d29a218.mp4",
};

// The intro (scripts/mailovna/intro-video), once for each color mode. It plays silent while it's on screen, unless the
// visitor stopped it or asked for less motion; turning the sound on starts it over.
export default function SectionVideo() {
	const root = useRef(null);
	const isStopped = useRef(false);
	const [isPlaying, setIsPlaying] = useState(false);
	const [isMuted, setIsMuted] = useState(true);
	const findVideo = () => [...root.current.querySelectorAll("video")].find((video) => video.offsetParent);

	useEffect(() => {
		isStopped.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
		const videos = root.current.querySelectorAll("video");
		if (!isStopped.current) findVideo().preload = "auto";
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.intersectionRatio < 0.15) videos.forEach((video) => video.pause());
				else if (!isStopped.current) findVideo()?.play().catch(() => {});
			},
			{ threshold: [0, 0.15] },
		);
		observer.observe(root.current);
		return () => observer.disconnect();
	}, []);

	function togglePlaying() {
		const video = findVideo();
		isStopped.current = !video.paused;
		if (video.paused) video.play().catch(() => {});
		else video.pause();
	}

	function toggleSound() {
		const video = findVideo();
		setIsMuted(!isMuted);
		video.muted = !isMuted;
		if (!isMuted) return;
		isStopped.current = false;
		video.currentTime = 0;
		video.play().catch(() => {});
	}

	return (
		<div ref={root} className="relative aspect-video overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_40px_80px_-40px_rgb(0_0_0/0.3)] dark:shadow-border">
			{Object.entries(VIDEOS).map(([mode, src]) => (
				<video
					key={mode}
					src={src}
					poster={`/marketing/intro-${mode}.webp`}
					width={1920}
					height={1080}
					muted={isMuted}
					loop
					playsInline
					preload="none"
					aria-label="Ukázka Mailovny: příprava newsletteru, plánování, statistiky a web"
					onClick={togglePlaying}
					onPlay={() => setIsPlaying(true)}
					onPause={() => setIsPlaying(false)}
					className={cn("size-full", mode === "light" ? "dark:hidden" : "hidden dark:block")}
				/>
			))}
			<div className="absolute right-2 bottom-2 flex gap-1.5 sm:right-4 sm:bottom-4 sm:gap-2">
				<Control label={isPlaying ? "Zastavit" : "Přehrát"} icon={isPlaying ? Pause : Play} onClick={togglePlaying} />
				<Control label={isMuted ? "Zapnout zvuk" : "Vypnout zvuk"} icon={isMuted ? VolumeX : Volume2} onClick={toggleSound} />
			</div>
		</div>
	);
}

function Control({ label, icon: Icon, onClick }) {
	return (
		<button type="button" aria-label={label} title={label} onClick={onClick} className="flex size-8 items-center justify-center rounded-full bg-black/60 text-white transition-colors duration-150 outline-none hover:bg-black/80 focus-visible:ring-3 focus-visible:ring-ring/50 sm:size-10">
			<Icon className="size-3.5 sm:size-4" />
		</button>
	);
}
