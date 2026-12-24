import { carPath } from "@/lib/car-path";
import React from "react";
import { GlassCard } from "@/components/liquid-glass";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { getFeaturedCars, getStockedBrands } from "@/actions/home";
import AdvisorButton from "@/components/advisor-button";
import CarCard from "@/components/car-card";
import FaqSection from "@/components/faq-section";
import BodyTiles from "@/components/home/body-tiles";
import EmiTeaser from "@/components/home/emi-teaser";
import Finder from "@/components/home/finder";
import HomeSearch from "@/components/home-search";
import LinkButton from "@/components/link-button";
import BrandMarquee from "@/components/home/brand-marquee";
import SectionLink from "@/components/section-link";
import SectionHead from "@/components/section-head";
import { formatCurrency } from "@/lib/helper";
import { formatKm } from "@/lib/india";
import { budgetBands } from "@/lib/site-content";
import { getSiteContent } from "@/lib/get-site-content";
import { getShowroom } from "@/lib/showroom";

export const dynamic = "force-dynamic";




export default async function Home() {
	const [featuredCars, showroom, content, brands] = await Promise.all([
		getFeaturedCars(6),
		getShowroom(),
		getSiteContent(),
		getStockedBrands(),
	]);
	const compared = featuredCars.slice(0, 3);
	const rows: [string, (car: (typeof compared)[number]) => string][] = [
		["Price", (car) => formatCurrency(car.price)],
		["KM driven", (car) => formatKm(car.mileage)],
		["Fuel", (car) => car.fuel_type],
		["Gearbox", (car) => car.transmission],
	];
	const startPrice = Math.round((featuredCars[0]?.price ?? 30000) / 1000) * 1000;

	return (
		<div className="container mx-auto flex flex-col gap-16 px-4 py-6 md:gap-28 md:py-12">
			<section className="space-y-6 md:space-y-10">
				<div className="flex flex-col gap-5 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
					<h1 className="display shrink-0 text-[clamp(1.6rem,8.6vw,5.5rem)]">
						{content.heroLine1}
						<br />
						{content.heroLine2} <span className="text-redline">{content.heroHighlight}</span>
					</h1>
					<p className="max-w-sm lg:min-w-72 lg:flex-1 leading-relaxed text-muted-foreground md:text-lg">
						{content.heroText}
					</p>
				</div>
				<div className="relative">
					<div className="relative h-80 overflow-hidden rounded-[28px] md:h-[640px] md:rounded-[44px]">
						<Image
							src="/3.jpg"
							alt="White sports car on a showroom floor"
							fill
							loading="eager"
							fetchPriority="high"
							sizes="(max-width: 1536px) 100vw, 1536px"
							className="object-cover object-[45%_70%]"
						/>
					</div>
					<div className="relative -mt-10 px-2 md:absolute md:inset-x-8 md:bottom-8 md:mt-0 md:px-0">
						<Finder />
					</div>
				</div>
				<HomeSearch />
			</section>

			{brands.length > 0 && <BrandMarquee brands={brands} />}

			<section className="space-y-6 md:space-y-9">
				<SectionHead eyebrow="Body types" title="Pick your shape" />
				<BodyTiles />
			</section>

			{featuredCars.length > 0 && (
				<section className="space-y-6 md:space-y-9">
					<SectionHead
						eyebrow="On the floor"
						title="In stock now"
						action={<SectionLink href="/cars">See all cars</SectionLink>}
					/>
					<div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
						{featuredCars.map((car) => (
							<CarCard key={car.id} car={car} />
						))}
					</div>
					<SectionLink href="/cars" className="w-full md:hidden">See all cars</SectionLink>
				</section>
			)}

			{compared.length > 1 && (
				<section className="space-y-6 md:space-y-9">
					<SectionHead
						eyebrow="Side by side"
						title="Compare before you choose"
						action={<SectionLink href="/compare">Compare your own cars</SectionLink>}
					/>
					<GlassCard tint={0.8} className="overflow-hidden rounded-[28px] ">
						<table className="w-full table-fixed border-collapse text-left text-sm md:text-base">
							<thead>
								<tr>
									<th scope="col" className="w-[26%] p-2.5 text-[13px] text-muted-foreground md:p-6">
										Car
									</th>
									{compared.map((car, i) => (
										<th
											key={car.id}
											scope="col"
											className={`break-words p-2.5 md:p-6 md:text-xl ${i === 2 ? "hidden md:table-cell" : ""}`}
										>
											<Link href={carPath(car)} className="hover:text-redline">
												{car.make} {car.model}
											</Link>
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{rows.map(([label, value]) => (
									<tr key={label} className="border-t border-foreground/10">
										<th scope="row" className="p-2.5 text-[13px] text-muted-foreground md:p-6">
											{label}
										</th>
										{compared.map((car, i) => (
											<td
												key={car.id}
												className={`break-words p-2.5 font-bold md:p-6 ${i === 2 ? "hidden md:table-cell" : ""}`}
											>
												{value(car)}
											</td>
										))}
									</tr>
								))}
							</tbody>
						</table>
					</GlassCard>
					<SectionLink href="/compare" className="w-full md:hidden">Compare your own cars</SectionLink>
				</section>
			)}

			<section className="space-y-6 md:space-y-9">
				<SectionHead eyebrow="Shop by budget" title="Every wallet" />
				<div className="border-t-2 border-foreground">
					{budgetBands(content).map((budget) => (
						<Link
							key={budget.name}
							href={`/cars?${budget.query}`}
							className="pressable group grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 border-b border-foreground/10 py-5 md:grid-cols-[4fr_3fr_5fr_auto] md:gap-6 md:py-9"
						>
							<span className="display text-xl group-hover:text-redline md:text-3xl">{budget.name}</span>
							<ArrowRight className="row-span-2 size-6 md:order-last md:row-span-1" />
							<span className="text-sm font-bold md:text-lg">{budget.range}</span>
							<span className="hidden text-muted-foreground md:block">{budget.note}</span>
						</Link>
					))}
				</div>
			</section>

			<section className="space-y-6 md:space-y-9">
				<SectionHead eyebrow="Finance" title="Know your monthly" />
				<EmiTeaser initialPrice={Math.min(20000000, Math.max(200000, startPrice))} />
			</section>

			<GlassCard material="tinted" className="grid items-center gap-6 rounded-[30px] bg-foreground px-5 py-8 text-background md:grid-cols-2 md:gap-14 md:rounded-[44px] md:p-16">
				<div className="min-w-0 space-y-4">
					<p className="text-[13px] font-bold uppercase tracking-[0.14em] text-[#ff8a75]">Car advisor</p>
					<h2 className="display text-3xl md:text-[52px]">Not sure? Just ask.</h2>
					<p className="max-w-md leading-relaxed opacity-80">
						Give your budget and how you will use the car. The advisor suggests only cars
						we have in stock.
					</p>
					<AdvisorButton size="lg" material="tinted" className="bg-primary text-white">
						Start a chat
					</AdvisorButton>
				</div>
				<div aria-hidden className="flex flex-col gap-3 text-[15px] leading-relaxed">
					<p className="max-w-[85%] self-end rounded-[22px] bg-primary px-4 py-3 text-white">
						{content.advisorStarters[0]}
					</p>
					<p className="max-w-[85%] self-start rounded-[22px] bg-background/15 px-4 py-3">
						Tell me how you will use it and I will pick from the cars on our floor.
					</p>
				</div>
			</GlassCard>

			<section className="space-y-6 md:space-y-9">
				<SectionHead eyebrow="How it works" title="Three steps to the keys" />
				<ol className="grid gap-3 md:grid-cols-3 md:gap-5">
					{content.steps.map(({ title, text }, i) => (
						<li key={title}>
<GlassCard tint={0.8} className="space-y-3 rounded-[28px] p-6 md:p-8">
							<span className="display block text-4xl text-redline md:text-7xl">0{i + 1}</span>
							<h3 className="text-xl font-bold">{title}</h3>
							<p className="leading-relaxed text-muted-foreground">{text}</p>
						</GlassCard>
</li>
					))}
				</ol>
			</section>

			<FaqSection />

			{showroom && (
				<section className="space-y-6 md:space-y-9">
					<SectionHead eyebrow="Showroom" title="Come see them" />
					<GlassCard tint={0.8} className="grid gap-8 rounded-[32px] p-6 md:grid-cols-2 md:p-11">
						<div className="min-w-0 space-y-5 [overflow-wrap:anywhere]">
							<dl className="space-y-4">
								{[
									["Address", showroom.address],
									["Phone", showroom.phone],
									["Email", showroom.email],
								].map(([label, value]) => (
									<div key={label}>
										<dt className="text-[13px] font-bold text-muted-foreground">{label}</dt>
										<dd className="text-lg font-bold">{value}</dd>
									</div>
								))}
							</dl>
							<LinkButton
								href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(showroom.address)}`}
							>
								Get directions
							</LinkButton>
						</div>
						{showroom.hours.length > 0 && (
							<dl className="min-w-0 self-center">
								{showroom.hours.map((h) => (
									<div key={h.day} className="flex justify-between gap-3 border-b border-foreground/10 py-3">
										<dt className="font-bold">{h.day}</dt>
										<dd className="text-right text-muted-foreground">{h.time}</dd>
									</div>
								))}
							</dl>
						)}
					</GlassCard>
				</section>
			)}
		</div>
	);
}
