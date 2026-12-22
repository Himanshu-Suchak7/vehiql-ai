import React from "react";
import { ArrowRight } from "lucide-react";

import LinkButton from "@/components/link-button";
import { cn } from "@/lib/utils";

// The "go further" button of a home section: a glass pill that turns black on hover.
export default function SectionLink({
	href,
	children,
	className,
}: {
	href: string;
	children: React.ReactNode;
	className?: string;
}) {
	return (
		<LinkButton
			href={href}
			material="tinted"
			className={cn(
				"min-h-12 justify-center bg-white px-6 font-bold text-foreground transition-colors hover:bg-foreground! hover:text-white! focus-visible:bg-foreground! focus-visible:text-white! active:bg-foreground! active:text-white!",
				className
			)}
		>
			{children}
			<ArrowRight className="size-4" />
		</LinkButton>
	);
}
