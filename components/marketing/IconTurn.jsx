import { cn } from "@/lib/utils";
import styles from "./icon-turn.module.css";

// The headline's own symbols, on tiles the size and shape of IconRival's: a gradient lit from above and a mark in
// shades of white. Their parts move while their turn shows (--turn, set by HeadlineTurns), and rest complete without
// motion. Grok's mark is its owner's trademark, unchanged, here to name an assistant that works with Mailovna.
const ICONS = {
	send: {
		tile: ["#38c6ff", "#2f6bff", "#4a2bff"],
		mark: (
			<>
				<g className={styles.plane} strokeLinejoin="round" strokeWidth="1">
					<path d="M25.4 6.8 6.8 13.9l6.4 3.3Z" fill="#fff" stroke="#fff" />
					<path d="m25.4 6.8-9.9 12.1 2.7 6.3Z" fill="#dbe7ff" stroke="#dbe7ff" />
					<path d="M25.4 6.8 13.2 17.2l.5 5.9 1.8-4.2Z" fill="#9dbcff" stroke="#9dbcff" />
				</g>
				<path d="m5.6 21.6 3-2.6M7.2 26.4l4-3.6" pathLength="1" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" className={styles.trail} />
			</>
		),
	},
	automation: {
		tile: ["#ffc53d", "#ff7a1a", "#f0305f"],
		mark: (
			<>
				<g fill="none" strokeWidth="2.6" strokeLinecap="round" className={styles.loop}>
					<path d="M16 5.9A10.1 10.1 0 0 1 24.75 21.05" stroke="url(#turn-loop-a)" />
					<path d="M16 26.1A10.1 10.1 0 0 1 7.25 10.95" stroke="url(#turn-loop-b)" />
				</g>
				<path d="m17.7 9.6-6.2 7.5h3.9l-1.1 5.3 6.2-7.5h-3.9Z" fill="#fff" stroke="#fff" strokeWidth="1" strokeLinejoin="round" className={styles.bolt} />
				<defs>
					<linearGradient id="turn-loop-a" gradientUnits="userSpaceOnUse" x1="16" y1="6" x2="25" y2="21">
						<stop stopColor="#fff" stopOpacity="0.15" />
						<stop offset="1" stopColor="#fff" />
					</linearGradient>
					<linearGradient id="turn-loop-b" gradientUnits="userSpaceOnUse" x1="16" y1="26" x2="7" y2="11">
						<stop stopColor="#fff" stopOpacity="0.15" />
						<stop offset="1" stopColor="#fff" />
					</linearGradient>
				</defs>
			</>
		),
	},
	results: {
		tile: ["#5ee9a0", "#12b886", "#0b7f8c"],
		mark: (
			<>
				<g fill="#fff">
					<rect x="6.8" y="19.4" width="4.8" height="6" rx="1.5" fillOpacity="0.6" className={styles.bar} />
					<rect x="13.6" y="16.6" width="4.8" height="8.8" rx="1.5" fillOpacity="0.8" className={styles.bar} style={{ "--bar": 1 }} />
					<rect x="20.4" y="12.8" width="4.8" height="12.6" rx="1.5" className={styles.bar} style={{ "--bar": 2 }} />
				</g>
				<path d="m7.4 14.8 6-4 3.6 1.6 5.6-5" pathLength="1" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.line} />
				<circle cx="22.8" cy="7.2" r="2.1" fill="#fff" className={styles.dot} />
			</>
		),
	},
	grok: {
		tile: ["#3a3a3f", "#0a0a0a", "#000"],
		mark: (
			<svg x="6" y="6" width="20" height="20" viewBox="0 0 24 24">
				<path d="M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815" fill="#fff" fillRule="evenodd" />
			</svg>
		),
	},
};

export default function IconTurn({ name, className }) {
	const { tile, mark } = ICONS[name];
	return (
		<svg viewBox="0 0 32 32" aria-hidden="true" className={cn("inline shrink-0 overflow-hidden", className)}>
			<defs>
				<linearGradient id={`turn-${name}`} x1="0.15" y1="0" x2="0.85" y2="1">
					{tile.map((color, index) => <stop key={color} offset={index / (tile.length - 1)} stopColor={color} />)}
				</linearGradient>
				<radialGradient id={`turn-${name}-light`} cx="0.3" cy="0" r="0.85">
					<stop stopColor="#fff" stopOpacity="0.38" />
					<stop offset="1" stopColor="#fff" stopOpacity="0" />
				</radialGradient>
			</defs>
			<rect width="32" height="32" rx="8" fill={`url(#turn-${name})`} />
			<rect width="32" height="32" rx="8" fill={`url(#turn-${name}-light)`} />
			{mark}
			<rect x="0.5" y="0.5" width="31" height="31" rx="7.5" fill="none" stroke="#fff" strokeOpacity="0.22" />
		</svg>
	);
}
