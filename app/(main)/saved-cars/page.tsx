import React from "react";
import SectionHead from "@/components/section-head";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getSavedCars } from "@/actions/car-listing";
import SavedCarsList from "./_components/saved-cars-list";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
	title: "Saved Cars | Vehiql",
	description: "View your saved cars and favorites",
};

const SavedCarsPage = async () => {
	const { userId } = await auth();
	if (!userId) {
		redirect("/sign-in?redirect=/saved-cars");
	}

	const savedCarsResult = await getSavedCars();

	return (
		<div className="container mx-auto px-4 py-12">
			<div className="mb-6 md:mb-9">
<SectionHead as="h1" eyebrow="Your garage" title="Saved cars" />
</div>
			<SavedCarsList initialData={savedCarsResult} />
		</div>
	);
};

export default SavedCarsPage;
