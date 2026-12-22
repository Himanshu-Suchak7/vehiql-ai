import React from "react";
import SectionHead from "@/components/section-head";
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getCarById } from "@/actions/car-listing";
import TestDriveForm from "./_components/test-drive-form";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
	return {
		title: "Book Test Drive | Vehiql",
		description: "Schedule a test drive in a few clicks",
	};
}

const TestDrivePage = async ({
	params,
}: {
	params: Promise<{ id: string }>;
}) => {
	const { userId } = await auth();
	const { id } = await params;

	if (!userId) {
		redirect(`/sign-in?redirect=/test-drive/${id}`);
	}

	const result = await getCarById(id);

	if (!result.success || !result.data) {
		notFound();
	}

	return (
		<div className="container mx-auto px-4 py-12">
			<div className="mb-6 md:mb-9">
<SectionHead as="h1" eyebrow="Test drive" title="Book your drive" />
</div>
			<TestDriveForm
				car={result.data}
				testDriveInfo={result.data.testDriveInfo}
			/>
		</div>
	);
};

export default TestDrivePage;
