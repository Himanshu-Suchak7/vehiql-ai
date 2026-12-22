import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// The library's GlassBadge is a single animated text pill; these carry icons and
// sit many to a screen, so they are CSS glass.
const badgeVariants = cva(
	"inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider backdrop-blur-md [&>svg]:size-3",
	{
		variants: {
			variant: {
				default: "border-primary/40 bg-primary/20 text-primary",
				secondary: "border-foreground/10 bg-foreground/10 text-foreground",
				destructive: "border-red-400/40 bg-red-500/20 text-red-700",
				outline: "border-foreground/10 text-foreground",
			},
		},
		defaultVariants: { variant: "default" },
	}
);

function Badge({
	className,
	variant,
	asChild = false,
	...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
	const Comp = asChild ? Slot : "span";
	return <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
