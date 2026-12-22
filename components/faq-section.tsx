"use client";

import React from "react";

import AdvisorButton from "@/components/advisor-button";
import SectionHead from "@/components/section-head";
import {
	GlassAccordion,
	GlassAccordionContent,
	GlassAccordionItem,
	GlassAccordionTrigger,
} from "@/components/liquid-glass/glass-accordion";
import { useSiteContent } from "@/components/site-content-provider";

export default function FaqSection() {
	const { faqs } = useSiteContent();
	if (!faqs.length) return null;

	return (
		<section className="grid gap-6 lg:grid-cols-[1fr_1.3fr] lg:gap-12">
			<div className="min-w-0 space-y-5">
				<SectionHead eyebrow="Before you visit" title="Good questions" />
				<p className="max-w-xs text-muted-foreground">
					Something else? The advisor answers from the cars we have in stock.
				</p>
				<AdvisorButton>Ask the advisor</AdvisorButton>
			</div>
			<div className="relative isolate min-w-0">
				<span aria-hidden className="faq-glow top-6 right-4 -z-10 size-56 bg-redline/30" />
				<span aria-hidden className="faq-glow bottom-10 left-0 -z-10 size-64 bg-[#2f5bff]/20 [animation-delay:-5s]" />
				<GlassAccordion variant="tiles" defaultValue={["faq-0"]} tint={0.55} blur={14} className="min-w-0">
					{faqs.map((faq, index) => (
						<GlassAccordionItem key={index} value={`faq-${index}`} className="faq-item">
							<GlassAccordionTrigger className="items-center gap-3 py-4 hover:no-underline! md:gap-5 md:py-5 md:text-lg">
								<span className="display grid size-9 shrink-0 place-items-center rounded-full bg-foreground/5 text-xs transition-all duration-300 group-hover/trigger:scale-110 group-hover/trigger:bg-foreground group-hover/trigger:text-white group-aria-expanded/trigger:bg-redline group-aria-expanded/trigger:text-white md:size-11">
									{String(index + 1).padStart(2, "0")}
								</span>
								<span className="min-w-0 flex-1 transition-transform duration-300 group-hover/trigger:translate-x-1">
									{faq.question}
								</span>
							</GlassAccordionTrigger>
							<GlassAccordionContent className="pb-5 md:pl-16">{faq.answer}</GlassAccordionContent>
						</GlassAccordionItem>
					))}
				</GlassAccordion>
			</div>
		</section>
	);
}
