import Link from "next/link";
import React from "react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
	return (
		<div className="flex flex-col items-center justify-center min-h-[100vh] px-4 text-center">
			<h1 className="display text-7xl text-redline mb-4">404</h1>
			<h2 className="text-2xl font-semibold mb-4">Page Not Found</h2>
			<p className="text-muted-foreground mb-8">
				Oops! The page you&apos;re looking for doesn&apos;t exist or has been
				moved.
			</p>
			<Link href="/">
				<Button>Return to Home</Button>
			</Link>
		</div>
	);
};

export default NotFound;
