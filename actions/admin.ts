"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { serializeCarData } from "@/lib/helper";
import { revalidatePath } from "next/cache";
import { Booking_Status } from "@/lib/generated/prisma";

export async function getAdmin() {
    const {userId} = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
        where: {clerk_user_id: userId},
    })

    if (!user || user.role !== "ADMIN") {
        return { authorized: false, reason: 'not-admin'};
    }
    return {authorized: true, user};
}

export async function getDashboardData() {
    try {
        const { userId } = await auth();
        if (!userId) throw new Error("Unauthorized");

        const user = await db.user.findUnique({
            where: { clerk_user_id: userId },
        });

        if (!user || user.role !== "ADMIN") {
            return {
                success: false,
                error: "Unauthorized",
            };
        }

        const [cars, testDrives] = await Promise.all([
            db.cars.findMany({
                select: {
                    id: true,
                    status: true,
                    featured: true,
                },
            }),
            db.test_Drive_Booking.findMany({
                select: {
                    id: true,
                    status: true,
                    car_id: true,
                },
            }),
        ]);

        const totalCars = cars.length;
        const availableCars = cars.filter((c) => c.status === "AVAILABLE").length;
        const soldCars = cars.filter((c) => c.status === "SOLD").length;
        const unavailableCars = cars.filter(
            (c) => c.status === "UNAVAILABLE"
        ).length;
        const featuredCars = cars.filter((c) => c.featured === true).length;

        const totalTestDrives = testDrives.length;
        const pendingTestDrives = testDrives.filter(
            (td) => td.status === "PENDING"
        ).length;
        const confirmedTestDrives = testDrives.filter(
            (td) => td.status === "CONFIRMED"
        ).length;
        const completedTestDrives = testDrives.filter(
            (td) => td.status === "COMPLETED"
        ).length;
        const cancelledTestDrives = testDrives.filter(
            (td) => td.status === "CANCELLED"
        ).length;
        const noShowTestDrives = testDrives.filter(
            (td) => td.status === "NO_SHOW"
        ).length;

        const completedTestDriveCarIds = testDrives
            .filter((td) => td.status === "COMPLETED")
            .map((td) => td.car_id);

        const soldCarsAfterTestDrive = cars.filter(
            (car) =>
                car.status === "SOLD" && completedTestDriveCarIds.includes(car.id)
        ).length;

        const conversionRate =
            completedTestDrives > 0
                ? Number(
                      ((soldCarsAfterTestDrive / completedTestDrives) * 100).toFixed(2)
                  )
                : 0;

        return {
            success: true,
            data: {
                cars: {
                    total: totalCars,
                    available: availableCars,
                    sold: soldCars,
                    unavailable: unavailableCars,
                    featured: featuredCars,
                },
                testDrives: {
                    total: totalTestDrives,
                    pending: pendingTestDrives,
                    confirmed: confirmedTestDrives,
                    completed: completedTestDrives,
                    cancelled: cancelledTestDrives,
                    noShow: noShowTestDrives,
                    conversionRate,
                },
            },
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return {
            success: false,
            error: message,
        };
    }
}

export async function getAdminTestDrives({
    search = "",
    status = "",
}: {
    search?: string;
    status?: string;
} = {}) {
    try {
        const { userId } = await auth();
        if (!userId) throw new Error("Unauthorized");

        const user = await db.user.findUnique({
            where: { clerk_user_id: userId },
        });

        if (!user || user.role !== "ADMIN") {
            return {
                success: false,
                error: "Unauthorized",
            };
        }

        const where: any = {};

        if (status && status !== "ALL") {
            where.status = status;
        }

        if (search) {
            where.OR = [
                {
                    car: {
                        OR: [
                            { make: { contains: search, mode: "insensitive" } },
                            { model: { contains: search, mode: "insensitive" } },
                        ],
                    },
                },
                {
                    user: {
                        OR: [
                            { name: { contains: search, mode: "insensitive" } },
                            { email: { contains: search, mode: "insensitive" } },
                        ],
                    },
                },
            ];
        }

        const bookings = await db.test_Drive_Booking.findMany({
            where,
            include: {
                car: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone_number: true,
                    },
                },
            },
            orderBy: [{ booking_date: "desc" }, { start_time: "asc" }],
        });

        const formattedBookings = bookings.map((booking) => ({
            id: booking.id,
            carId: booking.car_id,
            car: serializeCarData(booking.car),
            userId: booking.user_id,
            user: booking.user,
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
            error: message,
        };
    }
}

export async function updateTestDriveStatus(
    bookingId: string,
    newStatus: Booking_Status
) {
    try {
        const { userId } = await auth();
        if (!userId) throw new Error("Unauthorized");

        const user = await db.user.findUnique({
            where: { clerk_user_id: userId },
        });

        if (!user || user.role !== "ADMIN") {
            return {
                success: false,
                error: "Unauthorized",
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

        const validStatuses: Booking_Status[] = [
            "PENDING",
            "CONFIRMED",
            "COMPLETED",
            "CANCELLED",
            "NO_SHOW",
        ];

        if (!validStatuses.includes(newStatus)) {
            return {
                success: false,
                error: "Invalid status",
            };
        }

        await db.test_Drive_Booking.update({
            where: { id: bookingId },
            data: { status: newStatus },
        });

        revalidatePath("/admin/test-drives");
        revalidatePath("/reservations");

        return {
            success: true,
            message: "Test drive status updated successfully",
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return {
            success: false,
            error: message,
        };
    }
}