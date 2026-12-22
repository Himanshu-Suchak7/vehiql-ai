import { getAdmin } from "@/actions/admin";
import Header from "@/components/header";
import { notFound } from "next/navigation";
import React from "react";
import Sidebar from "./_components/sidebar";

const AdminLayout = async ({ children }) => {
	const admin = await getAdmin();

	if (!admin.authorized) {
		return notFound();
	}
	return (
		<div className="h-full">
			<Header isAdminPage={true} />
			<div className="md:fixed md:bottom-3 md:left-3 md:top-[5.75rem] md:z-30 md:flex md:w-56 md:flex-col md:overflow-y-auto">
				<Sidebar />
			</div>
			<main className="h-full px-4 py-6 md:pl-64 md:pr-6">{children}</main>
		</div>
	);
};

export default AdminLayout;
