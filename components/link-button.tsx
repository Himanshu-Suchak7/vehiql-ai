"use client";

import Link from "next/link";
import { GlassButton, type GlassButtonProps } from "@/components/liquid-glass";
import { cn } from "@/lib/utils";

// A glass link that is safe to use from a server component: the single child
// GlassButton's asChild needs is created on the client.
export default function LinkButton({
	href,
	children,
	className,
	material,
	size = "md",
	still,
}: {
	href: string;
	children: React.ReactNode;
	className?: string;
	material?: GlassButtonProps["material"];
	size?: GlassButtonProps["size"];
	still?: boolean;
}) {
	return (
		<GlassButton asChild material={material} size={size} still={still}>
			<Link href={href} className={cn("gap-1.5", className)}>
				{children}
			</Link>
		</GlassButton>
	);
}
