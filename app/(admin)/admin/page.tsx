import React from "react";
import SectionHead from "@/components/section-head";
import { getDashboardData } from "@/actions/admin";
import Dashboard from "./_components/dashboard";

export const metadata = {
	title: "Dashboard | Vehiql Admin",
	description: "Admin dashboard for Vehiql car marketplace",
};

const AdminPage = async () => {
	const dashboardData = await getDashboardData();

	return (
		<div className="p-6">
			<div className="mb-6 md:mb-9">
<SectionHead as="h1" eyebrow="Admin" title="Overview" />
</div>
			<Dashboard initialData={dashboardData} />
		</div>
	);
};

export default AdminPage;
