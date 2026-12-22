"use client";

import { carPath, testDrivePath } from "@/lib/car-path";
import SectionHead from "@/components/section-head";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Car, GitCompareArrows, Trash2, X } from "lucide-react";
import { useCompare } from "@/components/compare-provider";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/helper";
import { formatKm } from "@/lib/india";
import { useSiteContent } from "@/components/site-content-provider";
import { monthlyPayment } from "@/lib/finance";
import { formatSpec, SPEC_FIELDS } from "@/lib/specs";

const ComparePage = () => {
	const { items, removeCar, clearAll } = useCompare();
	const { loanRate } = useSiteContent();

	if (items.length === 0) {
		return (
			<div className="container mx-auto px-4 py-14">
				<GlassCard className="max-w-lg mx-auto p-8 text-center rounded-[28px] border border-foreground/10">
					<div className="h-12 w-12 rounded-2xl bg-foreground text-white flex items-center justify-center mx-auto mb-4">
						<GitCompareArrows className="h-6 w-6" />
					</div>
					<div className="mb-6 md:mb-9">
<SectionHead as="h1" eyebrow="Side by side" title="Compare" />
</div>
					<p className="text-sm text-muted-foreground mb-6">
						Tap the compare icon on up to 3 vehicles anywhere in the showroom to
						line up their specs and monthly payments.
					</p>
					<GlassButton
						asChild
						material="tinted"
						className="bg-foreground text-white"
					>
						<Link href="/cars">Browse Inventory</Link>
					</GlassButton>
				</GlassCard>
			</div>
		);
	}

	const specRows = [
		{
			label: "Price",
			render: (c: (typeof items)[number]) => (
				<span className="font-semibold text-foreground tabular-nums">
					{formatCurrency(c.price)}
				</span>
			),
		},
		{
			label: "Est. Monthly (60 mo)",
			render: (c: (typeof items)[number]) => (
				<span className="tabular-nums text-foreground">
					{formatCurrency(monthlyPayment(c.price, 5, loanRate))}/mo
				</span>
			),
		},
		{ label: "Year", render: (c: (typeof items)[number]) => c.year },
		{
			label: "KM driven",
			render: (c: (typeof items)[number]) => (
				<span className="tabular-nums">{formatKm(c.mileage)}</span>
			),
		},
		{ label: "Body Type", render: (c: (typeof items)[number]) => c.body_type },
		{ label: "Fuel Type", render: (c: (typeof items)[number]) => c.fuel_type },
		{
			label: "Transmission",
			render: (c: (typeof items)[number]) => c.transmission,
		},
		{ label: "Color", render: (c: (typeof items)[number]) => c.color },
		{
			label: "Seats",
			render: (c: (typeof items)[number]) => c.seating_capacity || "Not listed",
		},
		...SPEC_FIELDS.map((field) => ({
			label: field.label,
			render: (c: (typeof items)[number]) => formatSpec(c, field.key) ?? "Not listed",
		})),
	];

	return (
		<div className="container mx-auto px-4 py-8 md:py-12">
			<div className="flex flex-wrap items-end justify-between gap-4 mb-6">
				<SectionHead as="h1" eyebrow="Side by side" title="Compare" />
				<Button
					variant="outline"
					size="sm"
					onClick={clearAll}
					className="flex items-center gap-1.5"
				>
					<Trash2 className="h-4 w-4" />
					Clear All
				</Button>
			</div>

			<div className="overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
				<GlassCard tint={0.85} className="w-max max-w-none rounded-[28px] overflow-clip [--label:5.5rem] [--col:9.5rem] md:[--label:10rem] md:[--col:12rem]">
					{/* Vehicle Header Row */}
					<div
						className="grid border-b border-foreground/10"
						style={{
							gridTemplateColumns: `var(--label) repeat(${items.length}, minmax(var(--col), 22rem))`,
						}}
					>
						<div className="sticky left-0 z-10 bg-card p-3 flex items-end text-xs font-medium uppercase tracking-wider text-muted-foreground">
							Vehicle
						</div>
						{items.map((car) => (
							<div key={car.id} className="p-3 border-l border-foreground/10 relative min-w-0">
								<GlassButton
									type="button"
									onClick={() => removeCar(car.id)}
									aria-label={`Remove ${car.make} ${car.model}`}
									className="absolute top-3 right-3 z-10 size-9 p-0"
								>
									<X className="h-4 w-4" />
								</GlassButton>
								<div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-muted mb-3">
									{car.images && car.images.length > 0 ? (
										<Image
											src={car.images[0]}
											alt={`${car.year} ${car.make} ${car.model}`}
											fill
											className="object-cover"
										/>
									) : (
										<div className="w-full h-full flex items-center justify-center">
											<Car className="h-8 w-8 text-muted-foreground/60" />
										</div>
									)}
								</div>
								<h2 className="font-semibold text-foreground text-sm md:text-base">
									{car.year} {car.make} {car.model}
								</h2>
								<div className="mt-2 flex gap-2">
									<Link
										href={carPath(car)}
										className="text-xs font-medium text-foreground underline underline-offset-4"
									>
										Details
									</Link>
									<Link
										href={testDrivePath(car)}
										className="text-xs font-medium text-muted-foreground hover:text-foreground"
									>
										Book Drive
									</Link>
								</div>
							</div>
						))}
					</div>

					{/* Spec Rows */}
					{specRows.map((row) => (
						<div
							key={row.label}
							className="grid border-b last:border-b-0 border-foreground/10 text-sm"
							style={{
								gridTemplateColumns: `var(--label) repeat(${items.length}, minmax(var(--col), 22rem))`,
							}}
						>
							<div className="sticky left-0 z-10 bg-card p-3 text-xs md:text-sm text-muted-foreground font-medium">
								{row.label}
							</div>
							{items.map((car) => (
								<div key={car.id} className="p-3 border-l border-foreground/10 min-w-0 break-words font-mono text-xs md:text-sm">
									{row.render(car)}
								</div>
							))}
						</div>
					))}
				</GlassCard>
			</div>
		</div>
	);
};

export default ComparePage;
