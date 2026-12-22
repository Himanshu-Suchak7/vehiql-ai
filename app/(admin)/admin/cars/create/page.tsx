import React from "react";
import AddCarForm from "../_components/add-car-form";

export const metadata = {
	title: "Add New Car | Vehiql Admin",
	description: "Add a new cars to the marketplace",
};

const AddCars = () => {
	return (
		<div className="p-6">
			<h1 className="display text-2xl sm:text-3xl mb-6">Add New Car</h1>
			<AddCarForm />
		</div>
	);
};

export default AddCars;
