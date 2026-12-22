import type { Metadata } from "next";

import { getEditableContent } from "@/actions/content";
import ContentForm from "./_components/content-form";

export const metadata: Metadata = {
	title: "Site content | Vehiql Admin",
	description: "Edit showroom details and public page text",
};

export default async function ContentPage() {
	const { content, showroom } = await getEditableContent();

	return (
		<div className="p-3 sm:p-6">
			<h1 className="display mb-6 text-2xl sm:text-3xl">Site content</h1>
			<ContentForm initialContent={content} initialShowroom={showroom} />
		</div>
	);
}
