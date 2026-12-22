"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { useSiteContent } from "@/components/site-content-provider";
import { budgetBands } from "@/lib/site-content";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

const FIELDS = [
	{
		key: "budget",
		label: "Budget",
		options: [
			["any", "Any price"],
					],
	},
	{
		key: "body",
		label: "Body",
		options: [
			["any", "Any body type"],
			["bodyType=Hatchback", "Hatchback"],
			["bodyType=Sedan", "Sedan"],
			["bodyType=SUV", "SUV"],
			["drivetrain=4x4", "4x4"],
			["bodyType=Convertible", "Convertible"],
		],
	},
	{
		key: "fuel",
		label: "Fuel",
		options: [
			["any", "Any fuel"],
			["fuelType=Petrol", "Petrol"],
			["fuelType=Diesel", "Diesel"],
			["fuelType=Electric", "Electric"],
			["fuelType=Hybrid", "Hybrid"],
			["fuelType=CNG", "CNG"],
		],
	},
];

export default function Finder() {
	const router = useRouter();
	const bands = budgetBands(useSiteContent());
	const [picked, setPicked] = useState<Record<string, string>>({
		budget: "any",
		body: "any",
		fuel: "any",
	});

	const submit = (e: React.FormEvent) => {
		e.preventDefault();
		const query = Object.values(picked)
			.filter((v) => v !== "any")
			.join("&");
		router.push(query ? `/cars?${query}` : "/cars");
	};

	return (
		<form
			onSubmit={submit}
		>
<GlassCard tint={0.7} className="grid items-end gap-2 rounded-[28px] p-3 md:grid-cols-[1fr_1fr_1fr_auto] md:gap-3">
			{FIELDS.map((field) =>
				field.key === "budget"
					? { ...field, options: [...field.options, ...bands.map((band) => [band.query, band.range])] }
					: field
			).map((field) => (
				<div key={field.key} className="min-w-0 space-y-1">
					<p className="px-3 text-xs font-bold text-muted-foreground">{field.label}</p>
					<Select
						value={picked[field.key]}
						onValueChange={(v) => setPicked((p) => ({ ...p, [field.key]: v }))}
					>
						<SelectTrigger aria-label={field.label} className="w-full">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{field.options.map(([value, label]) => (
								<SelectItem key={value} value={value}>
									{label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			))}
			<GlassButton type="submit" size="lg" material="tinted" className="w-full bg-primary text-white">
				<Search className="size-4" />
				Show cars
			</GlassButton>
		</GlassCard>
</form>
	);
}
