"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronDown, Drama, HandHeart, Landmark, Music, Plus, School } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// More groups than the inbox shows, each with what they could send.
const MORE = [
	[Drama, "Divadla a kina", "Program na celý měsíc"],
	[BookOpen, "Knihovny", "Výstavy a autorská čtení"],
	[Music, "Kapely", "Koncerty a předprodej"],
	[School, "Školy", "Termíny, akce a zápisy"],
	[Landmark, "Obce", "Zprávy z radnice a okolí"],
	[HandHeart, "Neziskovky", "Komu pomohly dary"],
];
const CLOSE_MS = 180;

// The row under the inbox and its popover, opened by a tap, a click or a key, and by a mouse on its way over. The popover
// lives in the row's own box, which its transform makes what "fixed" is measured from: it scrolls with the page, where one
// at the end of the page would chase the row.
export default function MoreUses({ className, onOpenChange }) {
	const [isOpen, setIsOpen] = useState(false);
	const [box, setBox] = useState(null);
	const closing = useRef(null);
	const isMouse = useRef(false);

	useEffect(() => () => clearTimeout(closing.current), []);

	// iPhones send no click for a tap on plain text or background, which is what closes a popover from outside.
	useEffect(() => {
		if (!isOpen) return;
		const onPointerUp = (event) => {
			if (event.pointerType === "mouse" || box.contains(event.target)) return;
			setIsOpen(false);
			onOpenChange(false);
		};
		document.addEventListener("pointerup", onPointerUp);
		return () => document.removeEventListener("pointerup", onPointerUp);
	}, [isOpen, box, onOpenChange]);

	function change(open) {
		clearTimeout(closing.current);
		setIsOpen(open);
		onOpenChange(open);
	}
	const hover = {
		onPointerEnter: (event) => {
			isMouse.current = event.pointerType === "mouse";
			if (isMouse.current) change(true);
		},
		onPointerLeave: (event) => {
			if (event.pointerType !== "mouse") return;
			isMouse.current = false;
			clearTimeout(closing.current);
			closing.current = setTimeout(change, CLOSE_MS, false);
		},
	};

	return (
		<div ref={setBox} className="relative z-10 transform-gpu">
			<Popover open={isOpen} onOpenChange={change}>
				<PopoverTrigger
					className={cn("group/more touch-manipulation", className)}
					{...hover}
					onClick={(event) => {
						// A mouse over the row has just opened it: its click doesn't close it again.
						if (!isMouse.current || event.detail === 0) return;
						event.preventDefault();
						change(true);
					}}
				>
					<span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground transition-colors duration-200 group-data-[state=open]/more:bg-foreground group-data-[state=open]/more:text-background">
						<Plus className="size-5 transition-transform duration-200 group-data-[state=open]/more:rotate-45" />
					</span>
					<span className="min-w-0 flex-1">
						<span className="block text-[15px] font-medium">A další</span>
						<span className="mt-0.5 block truncate text-sm text-muted-foreground">Divadla, knihovny, školy, obce…</span>
					</span>
					<ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]/more:rotate-180" />
				</PopoverTrigger>
				<PopoverContent
					container={box}
					side="top"
					align="end"
					sideOffset={8}
					avoidCollisions={false}
					aria-label="Další příklady využití"
					className="max-h-none w-[min(34rem,calc(100vw-2rem))] p-2"
					onOpenAutoFocus={(event) => event.preventDefault()}
					{...hover}
				>
					<ul className="grid grid-cols-2 gap-x-1">
						{MORE.map(([Icon, name, example]) => (
							<li key={name} className="flex items-center gap-3 rounded-lg px-2 py-2">
								<span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted">
									<Icon className="size-[18px]" />
								</span>
								<span className="min-w-0">
									<span className="block text-sm font-medium">{name}</span>
									<span className="block truncate text-[13px] text-muted-foreground max-sm:hidden">{example}</span>
								</span>
							</li>
						))}
					</ul>
				</PopoverContent>
			</Popover>
		</div>
	);
}
