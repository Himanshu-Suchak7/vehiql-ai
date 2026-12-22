"use client";

import * as React from "react";
import {
	GlassDialogContent,
	GlassDialogFooter,
} from "@/components/liquid-glass/glass-dialog";
import { cn } from "@/lib/utils";

export {
	GlassDialog as Dialog,
	GlassDialogTrigger as DialogTrigger,
	GlassDialogClose as DialogClose,
	GlassDialogTitle as DialogTitle,
	GlassDialogDescription as DialogDescription,
} from "@/components/liquid-glass/glass-dialog";

export function DialogContent({ className, ...props }: React.ComponentProps<typeof GlassDialogContent>) {
	return (
		<GlassDialogContent
			dim={0.35}
			className={cn("w-[calc(100%-1.5rem)] max-w-md overflow-y-auto p-5 sm:p-6",
				// The pane's glass draws the page too sharply on dark; this veils it, under the content.
				"after:pointer-events-none after:absolute after:inset-0 after:-z-[1] after:rounded-[inherit] after:bg-popover/70 after:backdrop-blur-xl",
				className)}
			{...props}
		/>
	);
}

export function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
	return <div data-slot="dialog-header" className={cn("flex flex-col gap-2", className)} {...props} />;
}

export function DialogFooter({ className, ...props }: React.ComponentProps<typeof GlassDialogFooter>) {
	return <GlassDialogFooter className={cn("mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} {...props} />;
}
