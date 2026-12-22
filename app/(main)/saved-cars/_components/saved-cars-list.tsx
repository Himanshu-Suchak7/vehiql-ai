"use client";

import { GlassCard } from "@/components/liquid-glass";
import React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import CarCard from "@/components/car-card";
import { Button } from "@/components/ui/button";

interface SavedCarsListProps {
	initialData: {
		success: boolean;
		error?: string;
		data?: any[];
	};
}

const SavedCarsList = ({ initialData }: SavedCarsListProps) => {
	if (!initialData?.data || initialData.data.length === 0) {
		return (
			<GlassCard tint={0.8} className="flex min-h-80 flex-col items-center justify-center rounded-[32px] p-8 text-center">
				<div className="bg-muted p-4 rounded-full mb-4">
					<Heart className="h-8 w-8 text-muted-foreground" />
				</div>
				<h3 className="text-lg font-medium mb-2">No Saved Cars</h3>
				<p className="text-muted-foreground mb-6 max-w-md">
					You haven&apos;t saved any cars yet. Browse our listings and click the
					heart icon to save cars for later.
				</p>
				<Button variant="default" asChild>
					<Link href="/cars">Browse Cars</Link>
				</Button>
			</GlassCard>
		);
	}

	return (
		<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			{initialData.data.map((car) => (
				<CarCard key={car.id} car={{ ...car, wishlisted: true }} />
			))}
			<GlassCard tint={0.8} className="flex flex-col items-start justify-center gap-4 rounded-[28px] p-6 md:p-8">
				<h3 className="text-xl font-bold">Keep looking</h3>
				<p className="text-muted-foreground">Tap the heart on any car to keep it here.</p>
				<Button asChild>
					<Link href="/cars">Browse cars</Link>
				</Button>
			</GlassCard>
		</div>
	);
};

export default SavedCarsList;
