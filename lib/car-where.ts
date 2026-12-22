import type { Prisma } from "@/lib/generated/prisma";

export type CarQuery = {
	search?: string;
	make?: string;
	bodyType?: string;
	fuelType?: string;
	transmission?: string;
	drivetrain?: string;
	minPrice?: number;
	maxPrice?: number;
};

export type Facet = "make" | "bodyType" | "fuelType" | "transmission" | "drivetrain" | "price";

// The one definition of what matches, shared by the listing and the facet counts.
// `skip` leaves one facet out, so its own options are counted against the others.
export function carWhere(query: CarQuery, skip?: Facet) {
	const { search, make, bodyType, fuelType, transmission, drivetrain, minPrice, maxPrice } = query;
	const where: Prisma.CarsWhereInput = { status: "AVAILABLE" };
	const is = (value: string) => ({ equals: value, mode: "insensitive" as const });

	if (search) {
		where.OR = [
			{ make: { contains: search, mode: "insensitive" } },
			{ model: { contains: search, mode: "insensitive" } },
			{ description: { contains: search, mode: "insensitive" } },
			{ color: { contains: search, mode: "insensitive" } },
		];
	}
	if (make && skip !== "make") where.make = is(make);
	if (bodyType && skip !== "bodyType") where.body_type = is(bodyType);
	if (fuelType && skip !== "fuelType") where.fuel_type = is(fuelType);
	if (transmission && skip !== "transmission") where.transmission = is(transmission);
	if (drivetrain && skip !== "drivetrain") where.drivetrain = is(drivetrain);
	if (skip !== "price" && (minPrice || maxPrice)) {
		where.price = { gte: minPrice || 0, ...(maxPrice ? { lte: maxPrice } : {}) };
	}
	return where;
}
