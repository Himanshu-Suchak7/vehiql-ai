import * as React from "react";
import { GlassCard } from "@/components/liquid-glass";
import { cn } from "@/lib/utils";

// Cards hold forms and tables: tinted glass, no backdrop capture and no wide shadow.
const FLAT = { shadow: 0 };

function Card({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<GlassCard
			data-slot="card"
			material="tinted"
			optics={FLAT}
			className={cn("flex flex-col gap-6 rounded-3xl border border-foreground/10 bg-white py-6 text-card-foreground shadow-sm [&>span[style*=box-shadow]]:hidden", className)}
			{...props}
		/>
	);
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
	return <div data-slot="card-header" className={cn("flex flex-col gap-1.5 px-4 sm:px-6", className)} {...props} />;
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
	return <div data-slot="card-title" className={cn("font-display text-base font-bold leading-tight", className)} {...props} />;
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
	return <div data-slot="card-description" className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
	return <div data-slot="card-action" className={cn("self-start justify-self-end", className)} {...props} />;
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
	return <div data-slot="card-content" className={cn("px-4 sm:px-6", className)} {...props} />;
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
	return <div data-slot="card-footer" className={cn("flex items-center px-4 sm:px-6", className)} {...props} />;
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent };
