import SiteContentProvider from "@/components/site-content-provider";
import { getSiteContent } from "@/lib/get-site-content";
import type { Metadata, Viewport } from "next";
import { Manrope, JetBrains_Mono, Archivo } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import SiteFooter from "@/components/site-footer";
import CompareTray from "@/components/compare-tray";
import { CompareProvider } from "@/components/compare-provider";
import { ClerkProvider } from "@clerk/nextjs";
import { GlassToaster } from "@/components/liquid-glass/glass-toast";

const manrope = Manrope({
	subsets: ["latin"],
	variable: "--font-body",
});

const jetbrainsMono = JetBrains_Mono({
	subsets: ["latin"],
	variable: "--font-code",
});

const display = Archivo({
	subsets: ["latin"],
	axes: ["wdth"],
	variable: "--font-display-face",
});

export const metadata: Metadata = {
	metadataBase: new URL(
		process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
	),
	title: "Vehiql: Automotive Showroom",
	description:
		"Curated automotive marketplace with AI visual search, live test-drive scheduling, and side-by-side comparison.",
	appleWebApp: {
		capable: true,
		statusBarStyle: "default",
		title: "Vehiql",
	},
};

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	viewportFit: "cover",
	themeColor: "#f5f6f4",
};

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const content = await getSiteContent();

	return (
		<ClerkProvider
			appearance={{
				variables: {
					colorPrimary: "#c81e0a",
					colorBackground: "#ffffff",
					colorForeground: "#0e0f11",
					colorMutedForeground: "#545c6c",
					colorNeutral: "#11141b",
					colorInput: "#ffffff",
					colorInputForeground: "#11141b",
				},
			}}
		>
			<html lang="en-IN" className={`${manrope.variable} ${jetbrainsMono.variable} ${display.variable}`}>
				<body className="font-sans antialiased selection:bg-primary selection:text-white overflow-x-clip">
					<SiteContentProvider content={content}>
					<CompareProvider>
						<Header />
						<main className="min-h-dvh">{children}</main>
						<CompareTray />
						<MobileBottomNav />
						<GlassToaster side="top" align="center" />
						<SiteFooter />
					</CompareProvider>
					</SiteContentProvider>
				</body>
			</html>
		</ClerkProvider>
	);
}
