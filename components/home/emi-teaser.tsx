"use client";

import { GlassCard } from "@/components/liquid-glass";
import React, { useState } from "react";

import { EmiField } from "@/components/emi-field";
import { useSiteContent } from "@/components/site-content-provider";
import { downLimit, downStart, monthlyPayment } from "@/lib/finance";
import { formatCurrency } from "@/lib/helper";

export default function EmiTeaser({ initialPrice }: { initialPrice: number }) {
	const { loanRate } = useSiteContent();
	const [price, setPrice] = useState(initialPrice);
	const [paid, setPaid] = useState(() => downStart(initialPrice));
	const [years, setYears] = useState(5);
	const down = Math.min(paid, downLimit(price));

	return (
		<div className="grid gap-4 lg:grid-cols-[7fr_5fr]">
			<GlassCard tint={0.8} className="min-w-0 space-y-7 rounded-[32px] p-5 md:p-10">
				<EmiField
					label="Car price"
					hint="On road, before any loan"
					prefix="₹"
					value={price}
					min={200_000}
					max={Math.max(20_000_000, Math.ceil(initialPrice / 100_000) * 100_000)}
					step={50_000}
					onChange={setPrice}
				/>
				<EmiField
					label="Down payment"
					hint={`${Math.round((down / price) * 100)}% of the price`}
					prefix="₹"
					value={down}
					min={0}
					max={downLimit(price)}
					step={5000}
					onChange={setPaid}
				/>
				<EmiField
					label="Loan length"
					hint={`${years * 12} months`}
					suffix={years === 1 ? " year" : " years"}
					value={years}
					min={1}
					max={7}
					step={1}
					onChange={(next) => setYears(Math.round(next))}
				/>
			</GlassCard>
			<GlassCard material="tinted" className="flex min-w-0 flex-col justify-center gap-3 rounded-[32px] bg-foreground p-6 text-background md:p-11">
				<p className="font-bold opacity-75">Estimated monthly payment</p>
				<p aria-live="polite" className="display break-words text-[clamp(2rem,9vw,3.25rem)]">
					{formatCurrency(monthlyPayment(price - down, years, loanRate))}
				</p>
				<p className="text-[13px] leading-relaxed opacity-75">
					Example at {loanRate}% a year. Your bank sets the real rate.
				</p>
			</GlassCard>
		</div>
	);
}
