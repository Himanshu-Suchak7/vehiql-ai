"use client";

import { RangeSlider } from "@/components/liquid-glass/controls/RangeSlider";
import { cn } from "@/lib/utils";

// The library's glass slider behind the shadcn-style props the app uses.
// Callers print their own title and value, so its header is for screen readers only.
export function Slider({
	value,
	min = 0,
	max = 100,
	step = 1,
	onValueChange,
	className,
	"aria-label": label = "Value",
}: {
	value: number[];
	min?: number;
	max?: number;
	step?: number;
	onValueChange?: (value: number[]) => void;
	className?: string;
	"aria-label"?: string;
}) {
	return (
		<div className={cn("w-full [&>*]:max-w-none [&>*]:gap-0 [&>*>div:first-child:not(:only-child)]:sr-only", className)}>
			<RangeSlider
				value={value[0]}
				min={min}
				max={max}
				step={step}
				onChange={(next) => onValueChange?.([next])}
				label={label}
				showValue={false}
				color="#c81e0a"
			/>
		</div>
	);
}
