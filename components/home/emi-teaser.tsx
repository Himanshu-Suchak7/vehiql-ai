"use client";

import { GlassCard } from "@/components/liquid-glass";
import React, { useState } from "react";

import { Slider } from "@/components/ui/slider";
import { useSiteContent } from "@/components/site-content-provider";
import { monthlyPayment } from "@/lib/finance";
import { formatCurrency } from "@/lib/helper";

export default function EmiTeaser({ initialPrice }: { initialPrice: number }) {
	const { loanRate } = useSiteContent();
	const [price, setPrice] = useState(initialPrice);
	const [down, setDown] = useState(20);
	const [years, setYears] = useState(5);

	const rows = [
		{ label: "Car price", text: formatCurrency(price), value: price, set: setPrice, min: 200000, max: 20000000, step: 50000 },
		{ label: "Down payment", text: `${down}%`, value: down, set: setDown, min: 0, max: 50, step: 5 },
		{ label: "Loan length", text: `${years} ${years === 1 ? "year" : "years"}`, value: years, set: setYears, min: 1, max: 7, step: 1 },
	];

	return (
		<div className="grid gap-4 lg:grid-cols-[7fr_5fr]">
			<GlassCard tint={0.8} className="min-w-0 space-y-7 rounded-[32px] p-5 md:p-10">
				{rows.map((row) => (
					<div key={row.label} className="space-y-3">
						<p className="flex justify-between gap-3 font-bold">
							<span>{row.label}</span>
							<span className="tabular-nums">{row.text}</span>
						</p>
						<Slider
							aria-label={row.label}
							value={[row.value]}
							min={row.min}
							max={row.max}
							step={row.step}
							onValueChange={([v]) => row.set(v)}
						/>
					</div>
				))}
			</GlassCard>
			<GlassCard material="tinted" className="flex min-w-0 flex-col justify-center gap-3 rounded-[32px] bg-foreground p-6 text-background md:p-11">
				<p className="font-bold opacity-75">Estimated monthly payment</p>
				<p aria-live="polite" className="display break-words text-[clamp(2rem,10vw,4.5rem)]">
					{formatCurrency(monthlyPayment(price * (1 - down / 100), years, loanRate))}
				</p>
				<p className="text-[13px] leading-relaxed opacity-75">
					Example at {loanRate}% a year. Your bank sets the real rate.
				</p>
			</GlassCard>
		</div>
	);
}
