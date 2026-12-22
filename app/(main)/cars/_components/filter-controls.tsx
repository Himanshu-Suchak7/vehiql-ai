"use client";

import React from "react";
import { Check } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass";

export type FacetOption = { value: string; label: string; count: number };
export type FilterSection = { id: string; title: string; options: FacetOption[]; selected: string };

const CarFilterControls = ({
	sections,
	onPick,
}: {
	sections: FilterSection[];
	onPick: (id: string, value: string) => void;
}) => (
	<div className="space-y-6">
		{sections
			.filter((section) => section.options.length > 0)
			.map((section) => (
				<div key={section.id} className="space-y-3">
					<h4 className="text-sm font-medium">{section.title}</h4>
					<div className="flex flex-wrap gap-2 p-0.5">
						{section.options.map((option) => {
							const isSelected = section.selected.toLowerCase() === option.value.toLowerCase();
							return (
								<GlassButton
									key={option.value}
									type="button"
									size="sm"
									aria-pressed={isSelected}
									// A picked option stays clickable so it can always be undone.
									disabled={!isSelected && option.count === 0}
									material={isSelected ? "tinted" : "clear"}
									className={isSelected ? "bg-foreground text-white" : ""}
									onClick={() => onPick(section.id, isSelected ? "" : option.value)}
								>
									{option.label}
									<span className="ml-1.5 text-xs tabular-nums opacity-60">{option.count}</span>
									{isSelected && <Check className="ml-1 h-3 w-3 inline" />}
								</GlassButton>
							);
						})}
					</div>
				</div>
			))}
	</div>
);

export default CarFilterControls;
