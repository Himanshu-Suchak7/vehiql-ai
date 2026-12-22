import React from "react";
import type { Metadata } from "next";
import InquiriesList from "./_components/inquiries-list";

export const metadata: Metadata = {
	title: "Inquiries | Vehiql Admin",
	description: "Manage customer vehicle inquiries and offers",
};

const InquiriesPage = () => {
	return (
		<div className="p-6">
			<h1 className="display text-2xl sm:text-3xl mb-6">Customer Inquiries</h1>
			<InquiriesList />
		</div>
	);
};

export default InquiriesPage;
