"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/prisma";
import { serializeCarData } from "@/lib/helper";
import { Inquiry_Status } from "@/lib/generated/prisma";

export async function submitCarInquiry({
	carId,
	name,
	email,
	phone,
	offerAmount,
	message,
}: {
	carId: string;
	name: string;
	email: string;
	phone?: string;
	offerAmount?: number;
	message: string;
}) {
	try {
		if (!name.trim() || !email.trim() || !message.trim()) {
			return {
				success: false,
				error: "Name, email, and message are required",
			};
		}

		const car = await db.cars.findUnique({
			where: { id: carId },
		});

		if (!car) {
			return {
				success: false,
				error: "Vehicle not found",
			};
		}

		const { userId } = await auth();
		let dbUserId: string | null = null;
		if (userId) {
			const dbUser = await db.user.findUnique({
				where: { clerk_user_id: userId },
				select: { id: true },
			});
			dbUserId = dbUser?.id ?? null;
		}

		const inquiry = await db.car_Inquiry.create({
			data: {
				car_id: carId,
				user_id: dbUserId,
				name: name.trim(),
				email: email.trim(),
				phone: phone?.trim() || null,
				offer_amount:
					offerAmount && offerAmount > 0 ? Number(offerAmount) : null,
				message: message.trim(),
			},
		});

		revalidatePath("/admin/inquiries");
		return {
			success: true,
			data: {
				id: inquiry.id,
			},
		};
	} catch (error) {
		const msg = error instanceof Error ? error.message : "Unknown error";
		return {
			success: false,
			error: msg,
		};
	}
}

export async function getAdminInquiries(status = "ALL") {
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

		const inquiries = await db.car_Inquiry.findMany({
			where,
			include: {
				car: true,
			},
			orderBy: { created_at: "desc" },
		});

		return {
			success: true,
			data: inquiries.map((inq) => ({
				id: inq.id,
				carId: inq.car_id,
				car: serializeCarData(inq.car),
				name: inq.name,
				email: inq.email,
				phone: inq.phone,
				offerAmount: inq.offer_amount
					? parseFloat(inq.offer_amount.toString())
					: null,
				message: inq.message,
				status: inq.status,
				createdAt: inq.created_at.toISOString(),
			})),
		};
	} catch (error) {
		const msg = error instanceof Error ? error.message : "Unknown error";
		return {
			success: false,
			error: msg,
		};
	}
}

export async function updateInquiryStatus(
	inquiryId: string,
	status: Inquiry_Status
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

		await db.car_Inquiry.update({
			where: { id: inquiryId },
			data: { status },
		});

		revalidatePath("/admin/inquiries");
		return {
			success: true,
			message: "Inquiry status updated",
		};
	} catch (error) {
		const msg = error instanceof Error ? error.message : "Unknown error";
		return {
			success: false,
			error: msg,
		};
	}
}
