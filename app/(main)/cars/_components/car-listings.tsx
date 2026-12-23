"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Info } from "lucide-react";

import { getCars } from "@/actions/car-listing";
import CarCard from "@/components/car-card";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useFetch from "@/hooks/use-fetch";

const CarListings = () => {
	const searchParams = useSearchParams();
	const router = useRouter();
	const [currentPage, setCurrentPage] = useState(1);
	const limit = 6;

	const search = searchParams.get("search") || "";
	const make = searchParams.get("make") || "";
	const bodyType = searchParams.get("bodyType") || "";
	const fuelType = searchParams.get("fuelType") || "";
	const transmission = searchParams.get("transmission") || "";
	const drivetrain = searchParams.get("drivetrain") || "";
	const minPrice = searchParams.get("minPrice")
		? parseInt(searchParams.get("minPrice") as string, 10)
		: 0;
	const maxPrice = searchParams.get("maxPrice")
		? parseInt(searchParams.get("maxPrice") as string, 10)
		: Number.MAX_SAFE_INTEGER;
	const sortBy = searchParams.get("sortBy") || "newest";
	const page = parseInt(searchParams.get("page") || "1", 10);

	const { loading, fn: fetchCars, data: result, error } = useFetch(getCars);

	useEffect(() => {
		fetchCars({
			search,
			make,
			bodyType,
			fuelType,
			transmission,
			drivetrain,
			minPrice,
			maxPrice,
			sortBy,
			page,
			limit,
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		search,
		make,
		bodyType,
		fuelType,
		transmission,
		drivetrain,
		minPrice,
		maxPrice,
		sortBy,
		page,
	]);

	useEffect(() => {
		if (currentPage !== page) {
			setCurrentPage(page);
		}
	}, [page, currentPage]);

	const handlePageChange = (pageNum: number) => {
		const params = new URLSearchParams(searchParams.toString());
		params.set("page", pageNum.toString());
		router.push(`?${params.toString()}`);
	};

	if (loading && !result) {
		return (
			<div className="space-y-6">
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
					{Array.from({ length: 6 }).map((_, i) => (
						<div key={i} className="rounded-lg border overflow-hidden">
							<Skeleton className="h-48 w-full" />
							<div className="p-4 space-y-2">
								<Skeleton className="h-5 w-2/3" />
								<Skeleton className="h-4 w-1/2" />
								<Skeleton className="h-9 w-full mt-2" />
							</div>
						</div>
					))}
				</div>
			</div>
		);
	}

	if (error || (result && !result.success)) {
		return (
			<Alert variant="destructive">
				<Info className="h-4 w-4" />
				<AlertTitle>Error</AlertTitle>
				<AlertDescription>
					Failed to load cars. Please try again later.
				</AlertDescription>
			</Alert>
		);
	}

	if (!result || !result.data) {
		return null;
	}

	const { data: cars, pagination } = result;

	if (cars.length === 0) {
		return (
			<GlassCard className="min-h-[360px] flex flex-col items-center justify-center text-center p-6 sm:p-8 border border-foreground/10 rounded-[28px]">
				<div className="bg-ice/10 p-4 rounded-full mb-4">
					<Info className="h-8 w-8 text-ice" />
				</div>
				<h3 className="text-lg font-medium mb-2">No cars found</h3>
				<p className="text-muted-foreground mb-6 max-w-md text-sm">
					We couldn&apos;t find any cars matching your search criteria. Try
					adjusting your filters or search term.
				</p>
				<GlassButton asChild material="tinted" className="bg-primary text-white">
					<Link href="/cars">Clear all filters</Link>
				</GlassButton>
			</GlassCard>
		);
	}

	return (
		<div>
			<div className="flex justify-between items-center mb-6">
				<p className="text-muted-foreground">
					Showing{" "}
					<span className="font-medium">
						{(page - 1) * limit + 1} - {Math.min(page * limit, pagination.total)}
					</span>{" "}
					of <span className="font-medium">{pagination.total}</span> cars
				</p>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
				{cars.map((car: any, i) => (
					<CarCard key={car.id} car={car} eager={i < 2} />
				))}
			</div>

			{pagination.pages > 1 && (
				<div className="flex justify-center items-center gap-2 mt-10">
					<Button
						variant="outline"
						size="sm"
						disabled={page <= 1}
						onClick={() => handlePageChange(page - 1)}
					>
						Previous
					</Button>
					{Array.from({ length: pagination.pages }).map((_, idx) => {
						const pageNumber = idx + 1;
						return (
							<Button
								key={pageNumber}
								variant={pageNumber === page ? "default" : "outline"}
								size="sm"
								onClick={() => handlePageChange(pageNumber)}
							>
								{pageNumber}
							</Button>
						);
					})}
					<Button
						variant="outline"
						size="sm"
						disabled={page >= pagination.pages}
						onClick={() => handlePageChange(page + 1)}
					>
						Next
					</Button>
				</div>
			)}
		</div>
	);
};

export default CarListings;
