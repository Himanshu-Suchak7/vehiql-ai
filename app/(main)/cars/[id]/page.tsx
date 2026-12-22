import React from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { getCarById } from "@/actions/car-listing";
import { carPath } from "@/lib/car-path";
import CarDetails from "./_components/car-details";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	const result = await getCarById(id);

	if (!result.success || !result.data) {
		return {
			title: "Car Not Found | Vehiql",
			description: "The requested car could not be found",
		};
	}

	const car = result.data;
	return {
		title: `${car.year} ${car.make} ${car.model} | Vehiql`,
		description: car.description?.slice(0, 160) || "",
		openGraph: {
			images: car.images?.[0] ? [car.images[0]] : [],
		},
	};
}

const CarPage = async ({
	params,
}: {
	params: Promise<{ id: string }>;
}) => {
	const { id } = await params;
	const result = await getCarById(id);

	if (!result.success || !result.data) {
		notFound();
	}

	// One address per car: an old id link moves to the slug.
	if (result.data.slug && id !== result.data.slug) {
		permanentRedirect(carPath(result.data));
	}

	return (
		<div className="container mx-auto px-4 py-5 md:py-10">
			<CarDetails
				car={result.data}
				testDriveInfo={result.data.testDriveInfo}
			/>
		</div>
	);
};

export default CarPage;
