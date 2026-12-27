import Image from "next/image";
import { Archive, ArrowLeft, EllipsisVertical, Search, Signal, Star, Trash2, Wifi } from "lucide-react";
import menu from "@/public/marketing/clanek-menu.webp";
import { cn } from "@/lib/utils";
import { Letter, NEWSLETTER, come } from "./parts.jsx";
import styles from "./tile-play.module.css";

const MAILS = [
	{ from: "Jana Malá", at: "6:12", subject: "Večeře v sobotu?", text: "Zamluvila jsem stůl na osmou, hodí se ti to?", color: "bg-[#d9730d]" },
	{ from: "Kalendář", at: "Včera", subject: "Připomenutí: zubař v 11:00", text: "Zítra od 11:00 do 11:30", color: "bg-[#1a73e8]" },
	{ from: "Tomáš Bek", at: "Včera", subject: "Fotky z výletu", text: "Konečně jsem je protřídil, odkaz je uvnitř", color: "bg-[#188038]" },
	{ from: "Knihovna", at: "Út", subject: "Rezervace je připravená", text: "Vyzvednout ji můžete do pátku", color: "bg-[#9334e6]" },
	{ from: "Lea Dvořáková", at: "Po", subject: "Re: Plán na víkend", text: "Zní to dobře, vezmu deskovky", color: "bg-[#d93025]" },
];
const PUSH = "transition-[translate] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

// Gmail on a phone, light as Gmail is there: the issue comes in on top of the inbox, then opens over it.
export default function PhoneMail({ hasMail, isOpen, className }) {
	return (
		<div className={cn("overflow-hidden rounded-t-[42px] bg-black px-2.5 pt-2.5 shadow-[0_24px_48px_-12px_rgb(0_0_0/0.35)] ring-1 ring-white/15", className)}>
			<div className="relative flex h-full flex-col overflow-hidden rounded-t-[32px] bg-white text-[10px] leading-[14px] text-[#1f1f1f]">
				<div className="relative z-10 flex h-9 shrink-0 items-center justify-between bg-white px-5 pt-1">
					<span className="text-xs font-semibold tabular-nums">7:00</span>
					<span className="h-[18px] w-16 rounded-full bg-black" />
					<span className="flex items-center gap-1">
						<Signal className="size-2.5" strokeWidth={3} />
						<Wifi className="size-2.5" strokeWidth={3} />
						<span className="h-2 w-4 rounded-[2px] bg-emerald-500 ring-1 ring-black/20" />
					</span>
				</div>
				<div className="relative min-h-0 flex-1">
					<div className={cn("absolute inset-0 px-2", PUSH, isOpen && "-translate-x-1/3")}>
						<p className="mt-1 flex h-8 items-center gap-2 rounded-full bg-[#eaf1fb] px-3 text-[#5f6368]">
							<Search className="size-3" />
							Hledat v poště
						</p>
						<p className="mt-3 px-1.5 text-[#5f6368]">Hlavní</p>
						<div className={cn("grid transition-[grid-template-rows] duration-450 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none", hasMail ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
							<div className="overflow-hidden">
								<div className={cn("mt-1 rounded-xl bg-[#eaf1fb]", come(hasMail, styles.push))}>
									<Mail avatar={<Letter className="size-7 bg-black text-xs text-white" />} from={NEWSLETTER} at="7:00" subject="Od pondělí vaříme nové menu" text="Čtyři nová jídla a domácí dezert" isNew />
								</div>
							</div>
						</div>
						{MAILS.map(({ color, ...mail }) => (
							<Mail key={mail.from} avatar={<span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full text-xs text-white", color)}>{mail.from[0]}</span>} {...mail} />
						))}
					</div>
					<div className={cn("absolute inset-0 bg-white px-3.5 shadow-[-8px_0_16px_-8px_rgb(0_0_0/0.25)]", PUSH, isOpen ? "translate-x-0" : "translate-x-[110%]")}>
						<p className="flex h-8 items-center gap-3 text-[#444746]">
							<ArrowLeft className="mr-auto size-3.5" />
							<Archive className="size-3.5" />
							<Trash2 className="size-3.5" />
							<EllipsisVertical className="size-3.5" />
						</p>
						<p className="mt-1 flex items-start justify-between gap-2 text-sm leading-[18px]">
							<span className="text-balance">Od pondělí vaříme nové menu</span>
							<Star className="mt-0.5 size-3.5 shrink-0 text-[#444746]" />
						</p>
						<div className="mt-3 flex items-center gap-2">
							<Letter className="size-7 bg-black text-xs text-white" />
							<p>
								<span className="text-[11px] font-semibold">{NEWSLETTER}</span> <span className="text-[#5f6368]">7:00</span>
								<span className="block text-[#5f6368]">komu: mně</span>
							</p>
						</div>
						<p className="mt-4 text-[15px] leading-[18px] font-semibold tracking-tight text-balance">Nové menu je tady</p>
						<p className="mt-2 text-[11px] leading-4">Od pondělí vaříme čtyři nová jídla a k nim domácí dezert. Svíčková zůstává, nebojte.</p>
						<Image src={menu} alt="" sizes="250px" className="mt-3 h-26 w-full rounded-lg object-cover object-[50%_60%]" />
						<p className="mt-3 text-[11px] font-semibold">Co ochutnáte</p>
						<ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] leading-4">
							<li>pečený candát s rajčaty</li>
							<li>hovězí líčka na víně</li>
							<li>domácí gnocchi</li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	);
}

function Mail({ avatar, from, at, subject, text, isNew }) {
	return (
		<div className="flex gap-2 px-1.5 py-2">
			{avatar}
			<div className="min-w-0 flex-1">
				<p className={cn("flex justify-between gap-2", isNew && "font-bold")}>
					<span className="text-[11px]">{from}</span>
					<span className="text-[9px]">{at}</span>
				</p>
				<p className={cn("truncate", isNew && "font-bold")}>{subject}</p>
				<p className="truncate text-[#5f6368]">{text}</p>
			</div>
		</div>
	);
}
