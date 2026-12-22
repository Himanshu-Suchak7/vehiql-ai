"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { GlassButton } from "@/components/liquid-glass";

// An endless strip of brands. It stops while pointed at or focused, so a moving
// target never has to be chased. The motion lives in globals.css.
export default function BrandMarquee({ brands }: { brands: string[] }) {
	// The track slides by half its width, so each half must be wider than the screen.
	const half = Array.from({ length: Math.ceil(10 / brands.length) }, () => brands).flat();

	return (
		<div className="marquee border-y border-foreground/10 py-1 md:py-3">
			<ul aria-label="Brands" className="marquee-track">
				{[...half, ...half].map((brand, i) => {
					const copy = i >= brands.length; // repeats are decoration
					return (
						<li key={i} aria-hidden={copy || undefined} className={`shrink-0 px-1.5 py-3 md:px-2.5 ${copy ? "marquee-copy" : ""}`}>
							<GlassButton asChild material="tinted">
								<Link
									href={`/cars?make=${encodeURIComponent(brand)}`}
									tabIndex={copy ? -1 : undefined}
									className="group display h-12 gap-2 bg-white px-5 text-sm whitespace-nowrap text-foreground transition-[background-color,color,translate,scale] duration-300 hover:-translate-y-1 hover:scale-105 hover:bg-foreground! hover:text-white! focus-visible:bg-foreground! focus-visible:text-white! active:scale-95 md:h-16 md:px-8 md:text-lg"
								>
									{brand}
									<ArrowUpRight className="size-4 -rotate-45 text-redline transition-transform duration-300 group-hover:rotate-0 group-focus-visible:rotate-0" />
								</Link>
							</GlassButton>
						</li>
					);
				})}
			</ul>
		</div>
	);
}
