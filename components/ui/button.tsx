"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { GlassButton } from "@/components/liquid-glass";
import { cn } from "@/lib/utils";

// Shadcn's Button API, drawn in liquid glass. `ghost` and `link` have no body to
// make of glass, so they stay plain elements.
const buttonVariants = cva(
	"inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
	{
		variants: {
			variant: {
				default: "bg-primary text-primary-foreground",
				destructive: "bg-red-600 text-white",
				outline: "text-foreground",
				secondary: "text-foreground",
				ghost: "pressable hover:bg-foreground/10",
				link: "text-ice underline-offset-4 hover:underline",
			},
			size: {
				default: "h-11 px-5",
				sm: "h-9 px-3.5",
				lg: "h-12 px-7 text-[15px]",
				icon: "size-10 p-0",
			},
		},
		defaultVariants: { variant: "default", size: "default" },
	}
);

type ButtonProps = React.ComponentProps<"button"> &
	VariantProps<typeof buttonVariants> & { asChild?: boolean };

function Button({
	className,
	variant = "default",
	size = "default",
	asChild = false,
	children,
	...props
}: ButtonProps) {
	const classes = cn(buttonVariants({ variant, size, className }));

	if (variant === "ghost" || variant === "link") {
		const Comp = asChild ? Slot : "button";
		return (
			<Comp data-slot="button" className={classes} {...props}>
				{children}
			</Comp>
		);
	}

	const tinted = variant === "default" || variant === "destructive";
	return (
		<GlassButton
			data-slot="button"
			material={tinted ? "tinted" : "clear"}
			asChild={asChild}
			className={classes}
			{...(props as object)}
		>
			{children}
		</GlassButton>
	);
}

export { Button, buttonVariants };
