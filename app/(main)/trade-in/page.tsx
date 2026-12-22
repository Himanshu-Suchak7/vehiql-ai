import React from "react";
import SectionHead from "@/components/section-head";
import { formatCurrency } from "@/lib/helper";
import { GlassCard } from "@/components/liquid-glass";
import type { Metadata } from "next";

import LinkButton from "@/components/link-button";
import TradeInCard from "@/components/trade-in-card";
import { checkUser } from "@/lib/checkUser";
import { db } from "@/lib/prisma";
import TradeInForm from "./_components/trade-in-form";

export const metadata: Metadata = {
	title: "Trade in your car | Vehiql",
	description: "Send your car's details and photos and get an estimated trade-in price range.",
};

export default async function TradeInPage() {
	const user = await checkUser();
	const mine = user
		? await db.tradeIn.findMany({
				where: { user_id: user.id },
				orderBy: { created_at: "desc" },
				take: 10,
			})
		: [];

	const latest = mine[0];

	return (
		<div className="container mx-auto space-y-6 px-4 py-6 md:space-y-9 md:py-10">
			<header className="space-y-3">
				<SectionHead as="h1" eyebrow="Trade in" title="What is your car worth?" />
				<p className="max-w-md text-muted-foreground">
					Get an estimated range in a minute. Our team confirms the final price after
					seeing the car.
				</p>
			</header>

			<div className="grid items-start gap-5 lg:grid-cols-[7fr_5fr] [&>*]:min-w-0">

			{user ? (
				<TradeInForm />
			) : (
				<GlassCard tint={0.8} className="space-y-3 rounded-[32px] p-6 text-center">
					<p className="text-sm">Sign in to send your car and see the estimate.</p>
					<LinkButton href="/sign-in?redirect_url=/trade-in" material="tinted" className="bg-primary text-white">
						Sign in
					</LinkButton>
				</GlassCard>
			)}

				<GlassCard material="tinted" className="rounded-[32px] bg-foreground p-6 text-background md:p-9">
					<p className="font-bold opacity-75">AI estimate, not an offer</p>
					<p className="display my-4 break-words text-3xl md:text-[40px]">
						{latest?.estimate_low && latest.estimate_high
							? `${formatCurrency(latest.estimate_low)} to ${formatCurrency(latest.estimate_high)}`
							: "Your range shows here"}
					</p>
					<p className="leading-relaxed opacity-75">
						{latest
							? `Your latest request: ${latest.year} ${latest.make} ${latest.model}.`
							: "Send your car's details and photos."}{" "}
						Our team confirms the price after seeing the car.
					</p>
				</GlassCard>
			</div>

			{mine.length > 0 && (
				<section className="space-y-3">
					<h2 className="display text-xl">Your requests</h2>
					{mine.map((tradeIn) => (
						<TradeInCard key={tradeIn.id} tradeIn={tradeIn} />
					))}
				</section>
			)}
		</div>
	);
}
