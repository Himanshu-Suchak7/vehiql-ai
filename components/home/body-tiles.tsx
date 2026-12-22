import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { GlassCard } from "@/components/liquid-glass";

// Side profiles in one drawing language for every body type.
const BODIES = [
	{ name: "Hatchback", use: "City and first car", href: "/cars?bodyType=Hatchback", path: "M14 66V50l16-6 26-22c3-2 6-3 10-3h62c5 0 9 2 12 6l24 25 34 8c6 2 8 5 8 10v8" },
	{ name: "Sedan", use: "Family and business", href: "/cars?bodyType=Sedan", path: "M10 66V52l34-8 34-22c3-2 7-3 11-3h52c5 0 9 2 13 5l28 22 32 6c6 1 8 5 8 10v10" },
	{ name: "SUV", use: "Space and presence", href: "/cars?bodyType=SUV", path: "M12 66V44l14-4 18-24c2-3 6-4 10-4h88c5 0 9 2 12 6l20 26 30 6c6 2 8 5 8 10v12" },
	{ name: "4x4", use: "Off the tarmac", href: "/cars?drivetrain=4x4", path: "M14 62V40h22l8-28c1-3 4-4 7-4h90c4 0 6 2 8 5l14 27 45 6c5 1 7 4 7 8v10" },
	{ name: "Convertible", use: "Weekends", href: "/cars?bodyType=Convertible", path: "M10 66V52l40-8 46-3 24-20c3-2 7-1 9 2l-6 18 52 3 29 8c6 2 8 5 8 9v9" },
];

export default function BodyTiles() {
	return (
		<div className="grid grid-cols-2 gap-2.5 md:grid-cols-5 md:gap-3.5">
			{BODIES.map((body) => (
				<Link
					key={body.name}
					href={body.href}
					className="pressable group block min-w-0 rounded-[28px] last:col-span-2 md:last:col-span-1"
				>
					<GlassCard tint={0.8} className="flex h-full min-h-40 flex-col justify-between gap-5 rounded-[28px] p-4 transition-colors group-hover:text-white! group-focus-visible:text-white! group-active:text-white! md:min-h-60 md:p-5">
					<span aria-hidden className="absolute inset-0 rounded-[28px] bg-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100" />
					<ArrowRight className="relative size-5 self-end" />
					<svg
						viewBox="0 0 220 92"
						fill="none"
						stroke="currentColor"
						strokeWidth="2.6"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden
						className="relative mx-auto h-auto w-full max-w-56"
					>
						<path d={body.path} />
						<path d="M76 72h68" />
						<circle cx="56" cy="70" r="14" />
						<circle cx="56" cy="70" r="5" />
						<circle cx="168" cy="70" r="14" />
						<circle cx="168" cy="70" r="5" />
					</svg>
					<span className="relative min-w-0">
						<span className="display block text-[13px] min-[360px]:text-base md:text-[13px] lg:text-[15px] 2xl:text-xl">{body.name}</span>
						<span className="block text-[13px] opacity-70">{body.use}</span>
					</span>
					</GlassCard>
				</Link>
			))}
		</div>
	);
}
