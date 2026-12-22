"use client";

import React from "react";
import { Sparkles } from "lucide-react";

import { GlassButton, type GlassButtonProps } from "@/components/liquid-glass";

export const OPEN_ADVISOR = "vehiql:advisor";

// Opens the chat sheet that lives in the header.
export default function AdvisorButton({
	children,
	...props
}: { children: React.ReactNode } & Omit<GlassButtonProps, "asChild" | "onClick">) {
	return (
		<GlassButton {...props} onClick={() => window.dispatchEvent(new Event(OPEN_ADVISOR))}>
			<Sparkles className="size-4" />
			{children}
		</GlassButton>
	);
}
