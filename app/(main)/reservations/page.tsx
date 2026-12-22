import React from "react";
import SectionHead from "@/components/section-head";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getUserTestDrives } from "@/actions/test-drive";
import ReservationsList from "./_components/reservations-list";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
	title: "My Reservations | Vehiql",
	description: "Manage your test drive reservations",
};

const ReservationsPage = async () => {
	const { userId } = await auth();
	if (!userId) {
		redirect("/sign-in?redirect=/reservations");
	}

	const reservationsResult = await getUserTestDrives();

	return (
		<div className="container mx-auto px-4 py-12">
			<div className="mb-6 md:mb-9">
<SectionHead as="h1" eyebrow="Your bookings" title="My test drives" />
</div>
			<ReservationsList initialData={reservationsResult} />
		</div>
	);
};

export default ReservationsPage;
