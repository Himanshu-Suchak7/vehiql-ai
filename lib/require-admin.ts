import { auth } from "@clerk/nextjs/server";

import { db } from "@/lib/prisma";

export async function requireAdmin() {
	const { userId } = await auth();
	if (!userId) throw new Error("Unauthorized");

	const user = await db.user.findUnique({ where: { clerk_user_id: userId } });
	if (user?.role !== "ADMIN") throw new Error("Unauthorized");
}
