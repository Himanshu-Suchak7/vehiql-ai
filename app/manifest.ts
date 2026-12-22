import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: "Vehiql: Automotive Showroom",
		short_name: "Vehiql",
		description: "Browse cars, compare them and book a test drive.",
		start_url: "/",
		display: "standalone",
		background_color: "#f5f6f4",
		theme_color: "#f5f6f4",
		orientation: "portrait",
		icons: [
			{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
			{ src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
			{ src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
		],
	};
}
