"use client";

import { GlassCard } from "@/components/liquid-glass";
import { cn } from "@/lib/utils";
import { Calendar, Car, Cog, LayoutDashboard, MessageSquare, PenLine, Repeat } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

const groups = [
	{
		title: "Overview",
		routes: [{ label: "Dashboard", short: "Home", icon: LayoutDashboard, href: "/admin" }],
	},
	{
		title: "Inventory",
		routes: [
			{ label: "Cars", short: "Cars", icon: Car, href: "/admin/cars" },
			{ label: "Trade-ins", short: "Trades", icon: Repeat, href: "/admin/trade-ins" },
		],
	},
	{
		title: "Customers",
		routes: [
			{ label: "Test Drives", short: "Drives", icon: Calendar, href: "/admin/test-drives" },
			{ label: "Inquiries", short: "Inbox", icon: MessageSquare, href: "/admin/inquiries" },
		],
	},
	{
		title: "Setup",
		routes: [
			{ label: "Site content", short: "Site", icon: PenLine, href: "/admin/content" },
			{ label: "Settings", short: "Setup", icon: Cog, href: "/admin/settings" },
		],
	},
];

const routes = groups.flatMap((group) => group.routes);
const FLAT = { shadow: 0 };

const Sidebar = () => {
	const pathname = usePathname();
	// A section stays lit on its sub-pages, such as /admin/cars/create.
	const isActive = (href: string) =>
		href === "/admin" ? pathname === href : pathname.startsWith(href);

	return (
		<>
			<GlassCard
				material="tinted"
				optics={FLAT}
				className="hidden w-full self-start rounded-[28px] border border-foreground/10 bg-white p-3 shadow-sm md:block [&>span[style*=box-shadow]]:hidden"
			>
				<nav aria-label="Admin" className="space-y-4">
					{groups.map((group) => (
						<div key={group.title}>
							<p className="px-3 pb-1 text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
								{group.title}
							</p>
							<ul className="space-y-1">
								{group.routes.map((route) => (
									<li key={route.href}>
										<Link
											href={route.href}
											aria-current={isActive(route.href) ? "page" : undefined}
											className={cn(
												"pressable group flex h-11 items-center gap-3 rounded-full pr-4 pl-1.5 text-sm font-semibold transition-colors",
												isActive(route.href)
													? "bg-foreground text-background"
													: "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
											)}
										>
											<span
												className={cn(
													"grid size-8 shrink-0 place-items-center rounded-full transition-colors",
													isActive(route.href)
														? "bg-primary text-white"
														: "bg-foreground/5 group-hover:bg-white"
												)}
											>
												<route.icon className="size-4" />
											</span>
											{route.label}
										</Link>
									</li>
								))}
							</ul>
						</div>
					))}
				</nav>
			</GlassCard>

			<GlassCard
				material="tinted"
				optics={FLAT}
				className="fixed inset-x-2 bottom-[calc(env(safe-area-inset-bottom)+0.5rem)] z-50 mx-auto max-w-md rounded-[28px] border border-foreground/10 bg-white p-1.5 shadow-lg select-none md:hidden [&>span[style*=box-shadow]]:hidden"
			>
				<nav aria-label="Admin" className="grid h-[3.25rem] grid-cols-7">
					{routes.map((route) => (
						<Link
							key={route.href}
							href={route.href}
							aria-label={route.label}
							aria-current={isActive(route.href) ? "page" : undefined}
							className={cn(
								"pressable flex min-w-0 flex-col items-center justify-center gap-1 rounded-[22px] text-[10px] font-semibold",
								isActive(route.href) ? "bg-foreground text-background" : "text-muted-foreground"
							)}
						>
							<route.icon className="size-5" />
							<span className="max-w-full truncate">{route.short}</span>
						</Link>
					))}
				</nav>
			</GlassCard>
		</>
	);
};

export default Sidebar;
