"use client";

import React, { useEffect, useState } from "react";
import { Mail, MapPin, Navigation, Phone } from "lucide-react";

import SectionHead from "@/components/section-head";
import { GlassButton, GlassCard } from "@/components/liquid-glass";

type Day = {
	day_of_week: string;
	open_time: string;
	close_time: string;
	is_open: boolean;
};

const WEEK = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

// Shown until the dealership saves its own hours.
const DEFAULT_HOURS: Day[] = [...WEEK.slice(1), WEEK[0]].map((day) => ({
	day_of_week: day,
	open_time: day === "SATURDAY" ? "10:00" : "09:00",
	close_time: day === "SATURDAY" ? "16:00" : "18:00",
	is_open: day !== "SUNDAY",
}));

// Today and whether the doors are open, by the visitor's clock.
function status(hours: Day[], now: Date) {
	const today = WEEK[now.getDay()];
	const day = hours.find((d) => d.day_of_week === today);
	const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
	if (!day?.is_open) return { today, open: false, label: "Closed today" };
	if (time < day.open_time) return { today, open: false, label: `Opens at ${day.open_time}` };
	if (time >= day.close_time) return { today, open: false, label: "Closed for today" };
	return { today, open: true, label: `Open until ${day.close_time}` };
}

export default function DealershipSection({
	dealership,
}: {
	dealership?: {
		name?: string;
		address?: string;
		phone_number?: string;
		email?: string;
		working_hours?: Day[];
	} | null;
}) {
	const hours = dealership?.working_hours?.length ? dealership.working_hours : DEFAULT_HOURS;
	const name = dealership?.name ?? "Vehiql Motors";
	const address = dealership?.address;
	const phone = dealership?.phone_number;
	const email = dealership?.email;

	// Set after mount: the server's clock is not the visitor's.
	const [now, setNow] = useState<Date | null>(null);
	useEffect(() => {
		setNow(new Date());
		const timer = setInterval(() => setNow(new Date()), 60_000);
		return () => clearInterval(timer);
	}, []);
	const state = now ? status(hours, now) : null;

	const contacts = [
		phone && { icon: Phone, label: "Call us", value: phone, href: `tel:${phone.replace(/[^+\d]/g, "")}` },
		email && { icon: Mail, label: "Email us", value: email, href: `mailto:${email}` },
	].filter(Boolean) as { icon: typeof Phone; label: string; value: string; href: string }[];

	return (
		<section className="space-y-6 md:space-y-9">
			<SectionHead eyebrow="Come see them" title="Visit the showroom" />
			<div className="grid gap-4 md:gap-5 lg:grid-cols-[7fr_5fr] [&>*]:min-w-0">
				<GlassCard material="tinted" className="flex flex-col justify-between gap-8 rounded-[32px] bg-foreground p-6 text-background md:p-10">
					<div className="space-y-4">
						<span className="grid size-12 place-items-center rounded-full bg-primary text-white">
							<MapPin className="size-5" />
						</span>
						<h3 className="display text-2xl break-words md:text-4xl">{name}</h3>
						<p className="max-w-md text-base opacity-75 md:text-lg">{address ?? "Address not available"}</p>
					</div>

					<div className="space-y-3">
						{address && (
							<GlassButton asChild material="tinted" className="h-12 w-full justify-center gap-2 bg-primary font-bold text-white sm:w-auto sm:px-8">
								<a
									href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
									target="_blank"
									rel="noopener noreferrer"
								>
									<Navigation className="size-4" />
									Get directions
								</a>
							</GlassButton>
						)}
						<ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
							{contacts.map(({ icon: Icon, label, value, href }) => (
								<li key={label} className="min-w-0">
									<a href={href} className="pressable flex h-full min-h-14 items-center gap-3 rounded-2xl bg-white/10 px-4 py-2 transition-colors hover:bg-white/20">
										<Icon className="size-4 shrink-0" />
										<span className="min-w-0 flex-1">
											<span className="block text-xs opacity-60">{label}</span>
											<span className="block text-[13px] font-bold break-all sm:text-sm">{value}</span>
										</span>
									</a>
								</li>
							))}
						</ul>
					</div>
				</GlassCard>

				<GlassCard tint={0.8} className="rounded-[32px] p-5 md:p-8">
					<div className="mb-4 flex flex-wrap items-center justify-between gap-2">
						<h3 className="text-lg font-bold">Working hours</h3>
						{state && (
							<span className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${state.open ? "bg-emerald-500/15 text-emerald-700" : "bg-foreground/5 text-muted-foreground"}`}>
								<span aria-hidden className={`size-2 rounded-full ${state.open ? "animate-pulse bg-emerald-600" : "bg-muted-foreground"}`} />
								{state.label}
							</span>
						)}
					</div>
					<dl className="space-y-1">
						{hours.map((day) => {
							const today = state?.today === day.day_of_week;
							return (
								<div
									key={day.day_of_week}
									aria-current={today ? "date" : undefined}
									className={`flex items-center justify-between gap-3 rounded-full px-3 py-2 text-sm ${today ? "bg-foreground font-bold text-background" : ""}`}
								>
									<dt className={`capitalize ${today ? "" : "text-muted-foreground"}`}>{day.day_of_week.toLowerCase()}</dt>
									<dd className="tabular-nums">{day.is_open ? `${day.open_time} - ${day.close_time}` : "Closed"}</dd>
								</div>
							);
						})}
					</dl>
				</GlassCard>
			</div>
		</section>
	);
}
