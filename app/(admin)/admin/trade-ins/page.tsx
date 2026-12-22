import React from "react";
import type { Metadata } from "next";

import TradeInCard from "@/components/trade-in-card";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import StatusButtons from "./_components/status-buttons";

export const metadata: Metadata = {
	title: "Trade-ins | Vehiql Admin",
	description: "Review customer trade-in requests",
};

export default async function TradeInsPage() {
	await requireAdmin();
	const tradeIns = await db.tradeIn.findMany({
		include: { user: { select: { name: true, email: true } } },
		orderBy: { created_at: "desc" },
		take: 100,
	});

	return (
		<div className="p-4 sm:p-6">
			<h1 className="display mb-6 text-2xl sm:text-3xl">Trade-ins</h1>
			{tradeIns.length === 0 && (
				<p className="text-sm text-muted-foreground">No trade-in requests yet.</p>
			)}
			<div className="grid gap-4 xl:grid-cols-2">
				{tradeIns.map((tradeIn) => (
					<TradeInCard key={tradeIn.id} tradeIn={tradeIn}>
						<div className="break-words text-sm">
							<p className="font-medium">{tradeIn.user.name}</p>
							<p>{tradeIn.user.email}</p>
							{tradeIn.phone && <p>{tradeIn.phone}</p>}
							{tradeIn.notes && <p className="mt-2 text-muted-foreground">{tradeIn.notes}</p>}
						</div>
						<StatusButtons id={tradeIn.id} status={tradeIn.status} />
					</TradeInCard>
				))}
			</div>
		</div>
	);
}
