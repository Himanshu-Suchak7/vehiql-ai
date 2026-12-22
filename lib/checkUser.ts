import { currentUser } from "@clerk/nextjs/server";
import { db } from "./prisma";

export const checkUser = async () => {
	const user = await currentUser();

	if (!user) {
		return null;
	}

	const email = user.emailAddresses[0]?.emailAddress || "";
	const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
	const isDefaultAdmin = Boolean(
		adminEmail && email.toLowerCase() === adminEmail
	);

	try {
		const loggedInUser = await db.user.findUnique({
			where: {
				clerk_user_id: user.id,
			},
		});

		if (loggedInUser) {
			if (isDefaultAdmin && loggedInUser.role !== "ADMIN") {
				return await db.user.update({
					where: { id: loggedInUser.id },
					data: { role: "ADMIN" },
				});
			}
			return loggedInUser;
		}

		const newUser = await db.user.create({
			data: {
				clerk_user_id: user.id,
				name: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || null,
				profile_picture: user.imageUrl,
				email,
				role: isDefaultAdmin ? "ADMIN" : "USER",
			},
		});
		return newUser;
	} catch (error) {
		console.log(error instanceof Error ? error.message : error);
	}
};
