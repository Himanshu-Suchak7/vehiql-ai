"use client";

import React, { useTransition } from "react";

import { updateTradeInStatus } from "@/actions/trade-in";
import { GlassButton } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";
import type { TradeIn_Status } from "@/lib/generated/prisma";

const OPTIONS: [TradeIn_Status, string][] = [
	["PENDING", "Pending"],
	["REVIEWED", "Reviewed"],
	["CLOSED", "Closed"],
];

export default function StatusButtons({ id, status }: { id: string; status: TradeIn_Status }) {
	const [pending, startTransition] = useTransition();

	return (
		<div className="flex flex-wrap gap-2">
			{OPTIONS.map(([value, label]) => (
				<GlassButton
					key={value}
					size="sm"
					aria-pressed={status === value}
					material={status === value ? "tinted" : undefined}
					className={status === value ? "bg-primary text-white" : undefined}
					disabled={pending}
					onClick={() =>
						startTransition(async () => {
							try {
								await updateTradeInStatus(id, value);
							} catch {
								toast.error("Could not update the status.");
							}
						})
					}
				>
					{label}
				</GlassButton>
			))}
		</div>
	);
}
