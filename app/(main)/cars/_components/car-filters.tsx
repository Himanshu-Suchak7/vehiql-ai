"use client";

import { GlassCard } from "@/components/liquid-glass";
import React, { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Filter, Loader2, Sliders, X } from "lucide-react";

import type { getCarFacets } from "@/actions/car-listing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Sheet,
	SheetContent,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import CarFilterControls, { type FilterSection } from "./filter-controls";

type Facets = Awaited<ReturnType<typeof getCarFacets>>;

const CarFilters = ({ facets }: { facets: Facets }) => {
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const [isSheetOpen, setIsSheetOpen] = useState(false);
	const [pending, startTransition] = useTransition();

	// The URL is the only filter state: every change applies at once.
	const update = (changes: Record<string, string>) => {
		const params = new URLSearchParams(searchParams.toString());
		for (const [key, value] of Object.entries(changes)) {
			if (value) params.set(key, value);
			else params.delete(key);
		}
		params.delete("page");
		const query = params.toString();
		startTransition(() => router.push(query ? `${pathname}?${query}` : pathname, { scroll: false }));
	};

	const get = (key: string) => searchParams.get(key) || "";
	const minPrice = get("minPrice");
	const maxPrice = get("maxPrice");
	const budget = new URLSearchParams({
		...(minPrice && { minPrice }),
		...(maxPrice && { maxPrice }),
	}).toString();

	const sections: FilterSection[] = [
		{ id: "budget", title: "Budget", options: facets.budget, selected: budget },
		{ id: "make", title: "Make", options: facets.make, selected: get("make") },
		{ id: "bodyType", title: "Body Type", options: facets.bodyType, selected: get("bodyType") },
		{ id: "fuelType", title: "Fuel Type", options: facets.fuelType, selected: get("fuelType") },
		{ id: "transmission", title: "Transmission", options: facets.transmission, selected: get("transmission") },
		{ id: "drivetrain", title: "Drivetrain", options: facets.drivetrain, selected: get("drivetrain") },
	];

	const pick = (id: string, value: string) => {
		if (id !== "budget") return update({ [id]: value });
		const range = new URLSearchParams(value);
		update({ minPrice: range.get("minPrice") ?? "", maxPrice: range.get("maxPrice") ?? "" });
	};

	const activeFilterCount = [
		get("make"),
		get("bodyType"),
		get("fuelType"),
		get("transmission"),
		get("drivetrain"),
		budget,
	].filter(Boolean).length;

	const clearFilters = () =>
		update({
			make: "",
			bodyType: "",
			fuelType: "",
			transmission: "",
			drivetrain: "",
			minPrice: "",
			maxPrice: "",
		});

	const results = `Show ${facets.total} ${facets.total === 1 ? "car" : "cars"}`;

	return (
		<div className="flex lg:flex-col justify-between gap-4">
			{/* Mobile Filters */}
			<div className="lg:hidden mb-4">
				<Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
					<SheetTrigger asChild>
						<Button variant="outline" className="flex items-center gap-2">
							<Filter className="h-4 w-4" />
							Filters
							{activeFilterCount > 0 && (
								<Badge className="ml-1 h-5 w-5 rounded-full p-0 flex items-center justify-center">
									{activeFilterCount}
								</Badge>
							)}
						</Button>
					</SheetTrigger>
					<SheetContent side="bottom" className="w-full sm:max-w-md overflow-y-auto">
						<SheetHeader>
							<SheetTitle>Filters</SheetTitle>
						</SheetHeader>
						<div className="px-5 py-2" aria-busy={pending}>
							<CarFilterControls sections={sections} onPick={pick} />
						</div>
						<SheetFooter className="sm:justify-between flex-row pt-2 border-t space-x-4">
							<Button type="button" variant="outline" onClick={clearFilters} className="flex-1">
								Reset
							</Button>
							<Button type="button" onClick={() => setIsSheetOpen(false)} className="flex-1">
								{pending ? <Loader2 className="size-4 animate-spin" /> : results}
							</Button>
						</SheetFooter>
					</SheetContent>
				</Sheet>
			</div>

			{/* Sort Dropdown */}
			<Select
				value={searchParams.get("sortBy") || "newest"}
				onValueChange={(value) => update({ sortBy: value === "newest" ? "" : value })}
			>
				<SelectTrigger className="w-[180px] lg:w-full">
					<SelectValue placeholder="Sort by" />
				</SelectTrigger>
				<SelectContent>
					{[
						{ value: "newest", label: "Newest First" },
						{ value: "priceAsc", label: "Price: Low to High" },
						{ value: "priceDesc", label: "Price: High to Low" },
					].map((option) => (
						<SelectItem key={option.value} value={option.value}>
							{option.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>

			{/* Desktop Filters */}
			<div className="hidden lg:block">
				<GlassCard tint={0.8} className="overflow-hidden rounded-[28px]">
					<div className="p-4 border-b flex justify-between items-center">
						<div className="flex items-center">
							<Sliders className="mr-2 h-4 w-4" />
							<h3 className="font-medium">Filters</h3>
							{pending && <Loader2 className="ml-2 size-4 animate-spin" />}
						</div>
						{activeFilterCount > 0 && (
							<Button variant="ghost" size="sm" className="h-8 text-sm text-muted-foreground" onClick={clearFilters}>
								<X className="mr-1 h-3 w-3" />
								Clear All
							</Button>
						)}
					</div>
					<div className="p-4" aria-busy={pending}>
						<CarFilterControls sections={sections} onPick={pick} />
					</div>
				</GlassCard>
			</div>
		</div>
	);
};

export default CarFilters;
