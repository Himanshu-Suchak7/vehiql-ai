"use client";

import React, { useState } from "react";

import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";

type FieldProps = {
	label: string;
	hint: string;
	value: number;
	min: number;
	max: number;
	step: number;
	onChange: (value: number) => void;
	prefix?: string;
	suffix?: string;
};

// A number to type and a slider to drag. While typing, the box holds whatever
// is in it; the value changes only once that is a number inside the limits.
export function EmiField({ label, hint, value, min, max, step, onChange, prefix, suffix }: FieldProps) {
	const [typed, setTyped] = useState<string | null>(null);

	return (
		<div className="space-y-2">
			<div className="flex items-center justify-between gap-3">
				<div className="min-w-0">
					<p className="text-sm font-semibold">{label}</p>
					<p className="truncate text-xs text-muted-foreground">{hint}</p>
				</div>
				<div className="w-36 shrink-0">
					<Input
						aria-label={label}
						inputMode="decimal"
						start={prefix ? <span className="text-sm text-muted-foreground">{prefix}</span> : undefined}
						value={typed ?? (prefix ? value.toLocaleString("en-IN") : `${value}${suffix ?? ""}`)}
						onFocus={() => setTyped(String(value))}
						onBlur={() => setTyped(null)}
						onChange={(e) => {
							const text = e.target.value.replace(/[^0-9.]/g, "");
							setTyped(text);
							const next = Number(text);
							if (text && next >= min && next <= max) onChange(next);
						}}
					/>
				</div>
			</div>
			<Slider
				aria-label={label}
				value={[value]}
				min={min}
				max={max}
				step={step}
				onValueChange={([next]) => onChange(next)}
			/>
		</div>
	);
}
