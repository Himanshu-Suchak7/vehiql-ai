"use server";

import { serializeCarData } from "@/lib/helper";
import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function bookTestDrive({
	carId,
	bookingDate,
	startTime,
	endTime,
	notes,
}: {
	carId: string;
	bookingDate: string;
	startTime: string;
	endTime: string;
	notes?: string;
}) {
	try {
		const { userId } = await auth();
		if (!userId) throw new Error("You must be logged in to book a test drive");

		const user = await db.user.findUnique({
			where: { clerk_user_id: userId },
		});

		if (!user) throw new Error("User not found in database");

		const car = await db.cars.findUnique({
			where: { id: carId, status: "AVAILABLE" },
		});

		if (!car) throw new Error("Car not available for test drive");

		const existingBooking = await db.test_Drive_Booking.findFirst({
			where: {
				car_id: carId,
				booking_date: new Date(bookingDate),
				start_time: startTime,
				status: { in: ["PENDING", "CONFIRMED"] },
			},
		});

		if (existingBooking) {
			throw new Error(
				"This time slot is already booked. Please select another time."
			);
		}

		const booking = await db.test_Drive_Booking.create({
			data: {
				car_id: carId,
				user_id: user.id,
				booking_date: new Date(bookingDate),
				start_time: startTime,
				end_time: endTime,
				notes: notes || null,
				status: "PENDING",
			},
		});

		revalidatePath(`/test-drive/${carId}`);
		revalidatePath(`/cars/${carId}`);
		revalidatePath("/reservations");
		revalidatePath("/admin/test-drives");

		return {
			success: true,
			data: {
				...booking,
				booking_date: booking.booking_date.toISOString(),
				created_at: booking.created_at.toISOString(),
				modified_at: booking.modified_at.toISOString(),
			},
		};
	} catch (error) {
		const message = error instanceof Error ? error.message : "Unknown error";
		return {
			success: false,
			error: message || "Failed to book test drive",
		};
	}
}

export async function getUserTestDrives() {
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

		const bookings = await db.test_Drive_Booking.findMany({
			where: { user_id: user.id },
			include: {
				car: true,
			},
			orderBy: { booking_date: "desc" },
		});

		const formattedBookings = bookings.map((booking) => ({
			id: booking.id,
			carId: booking.car_id,
			car: serializeCarData(booking.car),
			bookingDate: booking.booking_date.toISOString(),
			startTime: booking.start_time,
			endTime: booking.end_time,
			status: booking.status,
			notes: booking.notes,
			createdAt: booking.created_at.toISOString(),
		}));

		return {
			success: true,
			data: formattedBookings,
		};
	} catch (error) {
		const message = error instanceof Error ? error.message : "Unknown error";
		return {
			success: false,
			error: message || "Failed to load test drives",
		};
	}
}

export async function cancelTestDrive(bookingId: string) {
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

		const booking = await db.test_Drive_Booking.findUnique({
			where: { id: bookingId },
		});

		if (!booking) {
			return {
				success: false,
				error: "Booking not found",
			};
		}

		if (booking.user_id !== user.id && user.role !== "ADMIN") {
			return {
				success: false,
				error: "Unauthorized to cancel this booking",
			};
		}

		if (booking.status === "CANCELLED") {
			return {
				success: false,
				error: "Booking is already cancelled",
			};
		}

		if (booking.status === "COMPLETED") {
			return {
				success: false,
				error: "Cannot cancel a completed booking",
			};
		}

		await db.test_Drive_Booking.update({
			where: { id: bookingId },
			data: { status: "CANCELLED" },
		});

		revalidatePath("/reservations");
		revalidatePath("/admin/test-drives");

		return {
			success: true,
			message: "Test drive cancelled successfully",
		};
	} catch (error) {
		const message = error instanceof Error ? error.message : "Unknown error";
		return {
			success: false,
			error: message || "Failed to cancel test drive",
		};
	}
}
