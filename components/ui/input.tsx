"use client";

import * as React from "react";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { cn } from "@/lib/utils";

// Fields are tinted library glass: it paints its own colour, so it never has to
// photograph the page behind it, and it casts no shadow. Cheap and identical everywhere.
const FLAT = { shadow: 0 };

// Width and margin classes belong to the glass field, not the <input> inside it.
function Input({
	className,
	type,
	size: _size,
	start,
	...props
}: React.ComponentProps<"input"> & { start?: React.ReactNode }) {
	return (
		<GlassInput
			type={type}
			start={start}
			clearable={false}
			material="tinted"
			optics={FLAT}
			className={cn("w-full border border-foreground/10 bg-white text-foreground focus-within:ring-2 focus-within:ring-ring", className)}
			{...(props as object)}
		/>
	);
}

export { Input };
