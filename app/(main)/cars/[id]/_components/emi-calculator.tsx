"use client";

import React, { useState } from "react";

import { EmiField } from "@/components/emi-field";
import { GlassCard } from "@/components/liquid-glass";
import { useSiteContent } from "@/components/site-content-provider";
import { downLimit, downStart, monthlyPayment } from "@/lib/finance";
import { formatCurrency } from "@/lib/helper";

const EmiCalculator = ({ price = 1_000_000 }: { price?: number }) => {
	const { loanRate } = useSiteContent();
	const [amount, setAmount] = useState(price);
	const [paid, setPaid] = useState(() => downStart(price));
	const [rate, setRate] = useState(loanRate);
	const [years, setYears] = useState(5);

	// A cheaper price can leave less room than what was already entered.
	const down = Math.min(paid, downLimit(amount));
	const loan = amount - down;
	const emi = monthlyPayment(loan, years, rate);
	const interest = emi * years * 12 - loan;
	// Room above the car's own price, so the thumb does not start against the end.
	const maxPrice = Math.ceil((price * 1.5) / 100_000) * 100_000;

	const rows = [
		{ label: "Down payment", value: formatCurrency(down) },
		{ label: "Loan amount", value: formatCurrency(loan) },
		{ label: "Total interest", value: formatCurrency(interest) },
		{ label: "Total you pay", value: formatCurrency(down + loan + interest) },
	];

	return (
		// The dialog pane never scrolls, so a short screen scrolls the calculator.
		<div className="-mx-2 grid min-h-0 gap-5 overflow-y-auto overflow-x-hidden overscroll-contain px-2 py-1 [scrollbar-width:none] md:grid-cols-[1.25fr_1fr]">
			<GlassCard
				material="tinted"
				className="flex flex-col justify-center gap-4 rounded-3xl bg-foreground p-5 text-background md:order-last"
			>
				<div aria-live="polite">
					<p className="text-xs font-semibold uppercase tracking-widest opacity-70">
						Monthly payment
					</p>
					<p className="display mt-1 break-words text-4xl tabular-nums">{formatCurrency(emi)}</p>
					<p className="text-xs opacity-70">for {years * 12} months</p>
				</div>
				<dl className="space-y-2 border-t border-background/20 pt-3 text-sm">
					{rows.map((row) => (
						<div key={row.label} className="flex justify-between gap-3">
							<dt className="opacity-70">{row.label}</dt>
							<dd className="font-semibold tabular-nums">{row.value}</dd>
						</div>
					))}
				</dl>
				<p className="text-[11px] leading-relaxed opacity-60">
					An estimate. Your lender sets the real rate and terms.
				</p>
			</GlassCard>

			<div className="min-w-0 space-y-4 overflow-clip [overflow-clip-margin:8px]">
				<EmiField
					label="Car price"
					hint="On road, before any loan"
					prefix="₹"
					value={amount}
					min={Math.min(100_000, price)}
					max={maxPrice}
					step={5000}
					onChange={setAmount}
				/>
				<EmiField
					label="Down payment"
					hint={`${Math.round((down / amount) * 100)}% of the price`}
					prefix="₹"
					value={down}
					min={0}
					max={downLimit(amount)}
					step={5000}
					onChange={setPaid}
				/>
				<EmiField
					label="Interest rate"
					hint="Per year"
					suffix="%"
					value={rate}
					min={1}
					max={25}
					step={0.1}
					onChange={setRate}
				/>
				<EmiField
					label="Loan length"
					hint={`${years * 12} months`}
					suffix={years === 1 ? " year" : " years"}
					value={years}
					min={1}
					max={8}
					step={1}
					onChange={(next) => setYears(Math.round(next))}
				/>
			</div>
		</div>
	);
};

export default EmiCalculator;
