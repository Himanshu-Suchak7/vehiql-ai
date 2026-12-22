import { getSiteContent } from "@/lib/get-site-content";
import { budgetBands } from "@/lib/site-content";
import React from "react";
import { GlassCard } from "@/components/liquid-glass";
import Link from "next/link";

import LinkButton from "@/components/link-button";
import { getShowroom } from "@/lib/showroom";

const COLUMNS = [
	["Buy", [["All cars", "/cars"], ["SUVs", "/cars?bodyType=SUV"], ["Electric", "/cars?fuelType=Electric"]]],
	["Services", [["Trade in", "/trade-in"], ["Compare", "/compare"]]],
	["Account", [["Saved cars", "/saved-cars"], ["Test drives", "/reservations"], ["Sign in", "/sign-in"]]],
] satisfies [string, [string, string][]][];

export default async function SiteFooter() {
	const [showroom, content] = await Promise.all([getShowroom(), getSiteContent()]);
	const [small, , flagship] = budgetBands(content);

	return (
		<footer data-site-footer className="overflow-hidden border-t border-foreground/10 bg-card pb-tabbar md:pb-0">
			<div className="container mx-auto px-4">
				<GlassCard material="tinted" className="mt-4 flex flex-col gap-6 rounded-[26px] bg-primary p-6 text-white md:mt-10 md:flex-row md:items-center md:justify-between md:rounded-[36px] md:p-12">
					<div>
						<p className="display text-3xl md:text-5xl">{content.footerTitle}</p>
						<p className="mt-3">{content.footerText}</p>
					</div>
					<LinkButton href="/trade-in" size="lg" material="tinted" className="bg-white text-neutral-900">
						Get an estimate
					</LinkButton>
				</GlassCard>

				<div className="grid grid-cols-2 gap-7 py-8 md:grid-cols-4">
					{COLUMNS.map(([title, links]) => (
						<nav key={title} aria-label={title} className="min-w-0">
							<p className="mb-1 text-[13px] font-extrabold uppercase tracking-[0.14em]">{title}</p>
							{(title === "Buy" ? [links[0], [small.range, `/cars?${small.query}`], ...links.slice(1)] : links).map(([label, href]) => (
								<Link key={label} href={href} className="flex min-h-11 items-center text-muted-foreground hover:text-redline">
									{label}
								</Link>
							))}
						</nav>
					))}
					{showroom && (
						<div className="min-w-0 space-y-2 text-muted-foreground [overflow-wrap:anywhere]">
							<p className="text-[13px] font-extrabold uppercase tracking-[0.14em] text-foreground">Visit</p>
							<p>{showroom.address}</p>
							<p>{showroom.phone}</p>
							<p>{showroom.email}</p>
						</div>
					)}
				</div>

				<p className="pb-4 text-sm text-muted-foreground">{content.footerCredit}</p>
			</div>
			<p aria-hidden className="display whitespace-nowrap text-center text-[17vw] leading-[0.78]">
				Vehi<span className="text-redline">QL</span>
			</p>
		</footer>
	);
}
