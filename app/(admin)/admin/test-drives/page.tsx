import React from "react";
import type { Metadata } from "next";
import TestDrivesList from "./_components/test-drives-list";

export const metadata: Metadata = {
	title: "Test Drives | Vehiql Admin",
	description: "Manage test drive bookings",
};

const TestDrivesPage = () => {
	return (
		<div className="p-6">
			<h1 className="display text-2xl sm:text-3xl mb-6">Test Drive Management</h1>
			<TestDrivesList />
		</div>
	);
};

export default TestDrivesPage;
