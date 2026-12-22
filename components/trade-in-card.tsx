import { formatKm } from "@/lib/india";
import React from "react";
import { GlassCard } from "@/components/liquid-glass";
import Image from "next/image";

import type { TradeIn } from "@/lib/generated/prisma";
import { formatCurrency } from "@/lib/helper";

const STATUS = { PENDING: "Waiting for review", REVIEWED: "Reviewed", CLOSED: "Closed" };

export default function TradeInCard({
	tradeIn,
	children,
}: {
	tradeIn: TradeIn;
	children?: React.ReactNode;
}) {
	const { estimate_low: low, estimate_high: high } = tradeIn;

	return (
		<article>
<GlassCard tint={0.8} className="min-w-0 space-y-3 rounded-3xl p-4">
			<div className="flex flex-wrap items-baseline justify-between gap-2">
				<h3 className="font-semibold">
					{tradeIn.year} {tradeIn.make} {tradeIn.model}
				</h3>
				<span className="eyebrow">{STATUS[tradeIn.status]}</span>
			</div>

			<p className="text-sm text-muted-foreground">
				{formatKm(tradeIn.mileage)} · {tradeIn.condition}
			</p>

			<div className="flex gap-2 overflow-x-auto">
				{tradeIn.images.map((src, i) => (
					<a
						key={src}
						href={src}
						target="_blank"
						rel="noreferrer"
						className="relative h-16 w-20 shrink-0 overflow-hidden rounded-2xl bg-white"
					>
						<Image src={src} alt={`Photo ${i + 1}`} fill sizes="80px" className="object-cover" />
					</a>
				))}
			</div>

			<div>
				<p className="eyebrow">AI estimate, not an offer</p>
				<p className="display text-xl">
					{low && high ? `${formatCurrency(low)} – ${formatCurrency(high)}` : "Needs a manual price"}
				</p>
				{tradeIn.estimate_note && (
					<p className="mt-1 text-sm text-muted-foreground">{tradeIn.estimate_note}</p>
				)}
			</div>

			{children}
		</GlassCard>
</article>
	);
}
