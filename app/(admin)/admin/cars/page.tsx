import React from "react";
import SectionHead from "@/components/section-head";
import CarsList from "./_components/car-list";

export const metadata = {
	title: "Cars | Vehiql Admin",
	description: "Manage cars in your marketplace",
};

const CarsPage = () => {
	return <div className="p-6">
        <div className="mb-6 md:mb-9">
<SectionHead as="h1" eyebrow="Admin" title="Cars" />
</div>
        <CarsList/>
    </div>;
};

export default CarsPage;
