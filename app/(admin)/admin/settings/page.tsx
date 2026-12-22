import type { Metadata } from "next";
import SettingsForm from "./_components/settings-form";

export const metadata: Metadata = {
	title: "Settings | Vehiql Admin",
	description: "Manage Dealership working hours and admin users",
};

const SettingsPage = () => {
	return (
		<div className="p-6">
			<h1 className="display text-2xl sm:text-3xl mb-6">Settings</h1>
			<SettingsForm />
		</div>
	);
};

export default SettingsPage;
