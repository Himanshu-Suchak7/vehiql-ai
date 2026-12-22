"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, GitCompareArrows, X } from "lucide-react";
import { GlassCard, GlassButton } from "@/components/liquid-glass";
import { useCompare } from "./compare-provider";

const CompareTray = () => {
	const pathname = usePathname();
	const { items, removeCar, clearAll } = useCompare();

	if (items.length === 0 || pathname === "/compare" || pathname?.startsWith("/admin")) {
		return null;
	}

	return (
		<div className="fixed bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom)+0.75rem)] md:bottom-6 inset-x-2 mx-auto z-40 max-w-xl">
			<GlassCard live tint={0.55} blur={8} 				className="rounded-3xl px-3 py-2.5 flex items-center justify-between gap-3"
			>
				<div className="flex items-center gap-2.5 min-w-0">
					<div className="h-9 w-9 rounded-xl bg-primary text-white max-[359px]:hidden flex items-center justify-center shrink-0">
						<GitCompareArrows className="h-4 w-4" />
					</div>
					<div className="min-w-0">
						<p className="text-xs font-semibold text-foreground">
							Compare ({items.length}/3)
						</p>
						<div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 max-[359px]:hidden">
							{items.map((car) => (
								<GlassButton
									key={car.id}
									type="button"
									size="sm"
									onClick={() => removeCar(car.id)}
									aria-label={`Remove ${car.make} ${car.model}`}
									className="shrink-0 whitespace-nowrap text-[11px]"
								>
									{car.make} {car.model}
									<X className="ml-1 inline h-3 w-3" />
								</GlassButton>
							))}
						</div>
					</div>
				</div>

				<div className="flex items-center gap-2 shrink-0">
					<GlassButton type="button" size="sm" onClick={clearAll}>
						Clear
					</GlassButton>
					<GlassButton
						asChild
						size="sm"
						material="tinted"
						className="bg-primary text-white"
					>
						<Link href="/compare" className="flex items-center gap-1">
							Compare
							<ArrowRight className="h-3.5 w-3.5" />
						</Link>
					</GlassButton>
				</div>
			</GlassCard>
		</div>
	);
};

export default CompareTray;
