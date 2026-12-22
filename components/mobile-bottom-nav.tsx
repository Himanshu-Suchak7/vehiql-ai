"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, CarFront, GitCompareArrows, Heart, Home } from "lucide-react";
import { GlassCard } from "@/components/liquid-glass";
import { cn } from "@/lib/utils";

const ITEMS = [
	{ label: "Home", href: "/", icon: Home, match: ["/"] },
	{ label: "Explore", href: "/cars", icon: CarFront, match: ["/cars"] },
	{ label: "Compare", href: "/compare", icon: GitCompareArrows, match: ["/compare"] },
	{ label: "Saved", href: "/saved-cars", icon: Heart, match: ["/saved-cars"] },
	{ label: "Drives", href: "/reservations", icon: CalendarClock, match: ["/reservations", "/test-drive"] },
];

const MobileBottomNav = () => {
	const pathname = usePathname() || "/";

	if (pathname.startsWith("/admin") || pathname.startsWith("/sign-")) {
		return null;
	}

	const active = ITEMS.findIndex((item) =>
		item.match.some((m) => (m === "/" ? pathname === "/" : pathname.startsWith(m)))
	);

	return (
		<nav
			aria-label="Primary"
			className="md:hidden fixed inset-x-2 bottom-[calc(env(safe-area-inset-bottom)+0.5rem)] z-50 mx-auto max-w-md select-none"
		>
			<GlassCard live tint={0.55} blur={8} className="rounded-[28px] p-1.5">
				<div className="relative grid grid-cols-5">
					{active >= 0 && (
						<span
							aria-hidden
							className="absolute inset-y-0 left-0 w-1/5 rounded-[22px] border border-foreground/10 bg-white/70 shadow-[inset_0_1px_0_#fff,0_4px_12px_rgb(20_30_60/0.12)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.4,0.5,1)] motion-reduce:transition-none"
							style={{ transform: `translateX(${active * 100}%)` }}
						/>
					)}
					{ITEMS.map((item, i) => (
						<Link
							key={item.href}
							href={item.href}
							aria-current={i === active ? "page" : undefined}
							className={cn(
								"pressable relative flex h-[3.25rem] min-w-0 flex-col items-center justify-center gap-1",
								i === active ? "text-foreground" : "text-muted-foreground"
							)}
						>
							<item.icon className={cn("size-5", i === active && "text-redline")} />
							<span className="max-w-full truncate text-[10px] font-semibold leading-none">
								{item.label}
							</span>
						</Link>
					))}
				</div>
			</GlassCard>
		</nav>
	);
};

export default MobileBottomNav;
