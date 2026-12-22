import { db } from "@/lib/prisma";

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];

// The dealership details an admin saved under Settings. Null until then, so
// the public pages never invent an address or opening hours.
export async function getShowroom() {
	try {
		const info = await db.dealership_Info.findFirst({ include: { working_hours: true } });
		if (!info) return null;
		return {
			name: info.name,
			address: info.address,
			phone: info.phone_number,
			email: info.email,
			hours: info.working_hours
				.sort((a, b) => DAYS.indexOf(a.day_of_week) - DAYS.indexOf(b.day_of_week))
				.map((h) => ({
					day: h.day_of_week[0] + h.day_of_week.slice(1, 3).toLowerCase(),
					time: h.is_open ? `${h.open_time} to ${h.close_time}` : "Closed",
				})),
		};
	} catch (error) {
		console.error("Could not load showroom details:", error);
		return null;
	}
}
