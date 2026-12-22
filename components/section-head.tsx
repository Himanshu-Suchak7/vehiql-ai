import React from "react";

export default function SectionHead({
	eyebrow,
	title,
	as: Title = "h2",
	action,
}: {
	eyebrow: string;
	title: React.ReactNode;
	as?: "h1" | "h2";
	action?: React.ReactNode;
}) {
	return (
		<div className="flex items-end justify-between gap-6">
			<div className="min-w-0 space-y-2">
				<p className="eyebrow">{eyebrow}</p>
				<Title className="display text-3xl md:text-[52px]">{title}</Title>
			</div>
			{/* Phones get the action below the section instead, in thumb reach. */}
			{action && <div className="hidden shrink-0 md:block">{action}</div>}
		</div>
	);
}
