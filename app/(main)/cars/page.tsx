import React, { Suspense } from "react";
import SectionHead from "@/components/section-head";
import type { Metadata } from "next";
import { getCarFacets } from "@/actions/car-listing";
import CarFilters from "./_components/car-filters";
import CarListings from "./_components/car-listings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
	title: "Cars | Vehiql",
	description: "Browse and search for your dream car",
};

const CarsPage = async ({
	searchParams,
}: {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}) => {
	const params = await searchParams;
	const one = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : undefined);
	const amount = (key: string) => Number(one(key)) || undefined;

	// Counted on the server for this exact URL, so every filter change refreshes them.
	const facets = await getCarFacets({
		search: one("search"),
		make: one("make"),
		bodyType: one("bodyType"),
		fuelType: one("fuelType"),
		transmission: one("transmission"),
		drivetrain: one("drivetrain"),
		minPrice: amount("minPrice"),
		maxPrice: amount("maxPrice"),
	});

	return (
		<div className="container mx-auto px-4 py-6 sm:py-10">
			<div className="mb-6 md:mb-9">
				<SectionHead as="h1" eyebrow="Inventory" title="Browse cars" />
			</div>

			<div className="flex flex-col lg:flex-row gap-8">
				<div className="w-full lg:w-72 shrink-0">
					<Suspense fallback={null}>
						<CarFilters facets={facets} />
					</Suspense>
				</div>

				<div className="min-w-0 flex-1">
					<Suspense fallback={null}>
						<CarListings />
					</Suspense>
				</div>
			</div>
		</div>
	);
};

export default CarsPage;
