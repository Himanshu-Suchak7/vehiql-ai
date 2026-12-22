"use server";

"use server";

import { serializeCarData } from "@/lib/helper";
import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { carWhere, type CarQuery, type Facet } from "@/lib/car-where";
import { getSiteContent } from "@/lib/get-site-content";
import { budgetBands } from "@/lib/site-content";

const COLUMNS = {
	make: "make",
	bodyType: "body_type",
	fuelType: "fuel_type",
	transmission: "transmission",
	drivetrain: "drivetrain",
} as const;

// Every option the stock offers, each with how many cars picking it would show
// alongside the other filters. Zero means the option is a dead end.
export async function getCarFacets(query: CarQuery) {
	const facet = async (key: keyof typeof COLUMNS) => {
		const by = [COLUMNS[key]] as ["make"];
		const [all, matching] = await Promise.all([
			db.cars.groupBy({ by, where: { status: "AVAILABLE" } }),
			db.cars.groupBy({ by, where: carWhere(query, key), _count: { _all: true } }),
		]);
		const column = COLUMNS[key] as "make";
		const counts = new Map(matching.map((row) => [row[column], row._count._all]));
		return all
			.flatMap((row) => (row[column] ? [row[column]] : []))
			.sort()
			.map((value) => ({ value, label: value, count: counts.get(value) ?? 0 }));
	};

	const price = async () => {
		const others = carWhere(query, "price" satisfies Facet);
		const bands = budgetBands(await getSiteContent());
		return Promise.all(
			bands.map(async (band) => {
				const range = new URLSearchParams(band.query);
				const min = Number(range.get("minPrice")) || undefined;
				const max = Number(range.get("maxPrice")) || undefined;
				const count = await db.cars.count({
					where: { ...others, price: { gte: min ?? 0, ...(max ? { lte: max } : {}) } },
				});
				return { value: band.query, label: band.range, count };
			})
		);
	};

	const [make, bodyType, fuelType, transmission, drivetrain, budget, total] = await Promise.all([
		facet("make"),
		facet("bodyType"),
		facet("fuelType"),
		facet("transmission"),
		facet("drivetrain"),
		price(),
		db.cars.count({ where: carWhere(query) }),
	]);

	return { make, bodyType, fuelType, transmission, drivetrain, budget, total };
}

export async function getCars({
	search = "",
	make = "",
	bodyType = "",
	fuelType = "",
	transmission = "",
	drivetrain = "",
	minPrice = 0,
	maxPrice = Number.MAX_SAFE_INTEGER,
	sortBy = "newest",
	page = 1,
	limit = 6,
}: {
	search?: string;
	make?: string;
	bodyType?: string;
	fuelType?: string;
	transmission?: string;
	drivetrain?: string;
	minPrice?: number;
	maxPrice?: number;
	sortBy?: string;
	page?: number;
	limit?: number;
}) {
	try {
		const { userId } = await auth();
		let dbUser: any = null;

		if (userId) {
			dbUser = await db.user.findUnique({
				where: { clerk_user_id: userId },
			});
		}

		const where = carWhere({
			search,
			make,
			bodyType,
			fuelType,
			transmission,
			drivetrain,
			minPrice,
			maxPrice: maxPrice < Number.MAX_SAFE_INTEGER ? maxPrice : undefined,
		});

		const skip = (page - 1) * limit;

		let orderBy: any = {};
		switch (sortBy) {
			case "priceAsc":
				orderBy = { price: "asc" };
				break;
			case "priceDesc":
				orderBy = { price: "desc" };
				break;
			case "newest":
			default:
				orderBy = { created_at: "desc" };
				break;
		}

		const totalCars = await db.cars.count({ where });

		const cars = await db.cars.findMany({
			where,
			take: limit,
			skip,
			orderBy,
		});

		let wishlisted = new Set<string>();
		if (dbUser) {
			const savedCars = await db.saved_Cars.findMany({
				where: { user_id: dbUser.id },
				select: { car_id: true },
			});
			wishlisted = new Set(savedCars.map((saved) => saved.car_id));
		}

		const serializedCars = cars.map((car) =>
			serializeCarData(car, wishlisted.has(car.id))
		);

		return {
			success: true,
			data: serializedCars,
			pagination: {
				total: totalCars,
				page,
				limit,
				pages: Math.ceil(totalCars / limit),
			},
		};
	} catch (error) {
		const message = error instanceof Error ? error.message : "Unknown error";
		throw new Error("Error fetching cars: " + message);
	}
}

export async function getSavedCars() {
	try {
		const { userId } = await auth();
		if (!userId) {
			return {
				success: false,
				error: "Unauthorized",
			};
		}

		const user = await db.user.findUnique({
			where: { clerk_user_id: userId },
		});

		if (!user) {
			return {
				success: false,
				error: "User not found",
			};
		}

		const savedCars = await db.saved_Cars.findMany({
			where: { user_id: user.id },
			include: {
				car: true,
			},
			orderBy: {
				saved_at: "desc",
			},
		});

		const cars = savedCars.map((saved) => serializeCarData(saved.car, true));

		return {
			success: true,
			data: cars,
		};
	} catch (error) {
		const message = error instanceof Error ? error.message : "Unknown error";
		return {
			success: false,
			error: "Error fetching saved cars: " + message,
		};
	}
}

export async function toggleSavedCar(carId: string) {
	try {
		const { userId } = await auth();
		if (!userId) throw new Error("Unauthorized");

		const user = await db.user.findUnique({
			where: { clerk_user_id: userId },
		});

		if (!user) throw new Error("User not found");

		const car = await db.cars.findUnique({
			where: { id: carId },
		});

		if (!car) {
			return {
				success: false,
				error: "Car not found",
			};
		}

		const existingSave = await db.saved_Cars.findUnique({
			where: {
				user_id_car_id: {
					user_id: user.id,
					car_id: carId,
				},
			},
		});

		if (existingSave) {
			await db.saved_Cars.delete({
				where: {
					user_id_car_id: {
						user_id: user.id,
						car_id: carId,
					},
				},
			});

			revalidatePath("/saved-cars");
			return {
				success: true,
				saved: false,
				message: "Car removed from saved cars",
			};
		}

		await db.saved_Cars.create({
			data: {
				user_id: user.id,
				car_id: carId,
			},
		});

		revalidatePath("/saved-cars");
		return {
			success: true,
			saved: true,
			message: "Car added to saved cars",
		};
	} catch (error) {
		const message = error instanceof Error ? error.message : "Unknown error";
		throw new Error("Error toggling saved car: " + message);
	}
}

export async function getCarById(carId: string) {
	try {
		const { userId } = await auth();
		let dbUser: any = null;

		if (userId) {
			dbUser = await db.user.findUnique({
				where: { clerk_user_id: userId },
			});
		}

		// The URL carries the slug; older links and bookings still carry the id.
		const car = await db.cars.findFirst({
			where: { OR: [{ slug: carId }, { id: carId }] },
		});

		if (!car) {
			return {
				success: false,
				error: "Car not found",
			};
		}

		let isWishlisted = false;
		let userTestDrive: any = null;

		if (dbUser) {
			const savedCar = await db.saved_Cars.findUnique({
				where: {
					user_id_car_id: {
						user_id: dbUser.id,
						car_id: car.id,
					},
				},
			});
			isWishlisted = !!savedCar;

			const existingTestDrive = await db.test_Drive_Booking.findFirst({
				where: {
					car_id: car.id,
					user_id: dbUser.id,
					status: { in: ["PENDING", "CONFIRMED"] },
				},
				orderBy: { created_at: "desc" },
			});

			if (existingTestDrive) {
				userTestDrive = {
					id: existingTestDrive.id,
					status: existingTestDrive.status,
					bookingDate: existingTestDrive.booking_date.toISOString(),
					startTime: existingTestDrive.start_time,
					endTime: existingTestDrive.end_time,
				};
			}
		}

		const dealership = await db.dealership_Info.findFirst({
			include: {
				working_hours: {
					orderBy: {
						day_of_week: "asc",
					},
				},
			},
		});

		return {
			success: true,
			data: {
				...serializeCarData(car, isWishlisted),
				testDriveInfo: {
					userTestDrive,
					dealership: dealership
						? {
								...dealership,
								created_at: dealership.created_at.toISOString(),
								updated_at: dealership.updated_at.toISOString(),
								working_hours: dealership.working_hours.map((wh) => ({
									...wh,
									created_at: wh.created_at.toISOString(),
									updated_at: wh.updated_at.toISOString(),
								})),
						  }
						: null,
				},
			},
		};
	} catch (error) {
		const message = error instanceof Error ? error.message : "Unknown error";
		throw new Error("Error fetching car details: " + message);
	}
}
