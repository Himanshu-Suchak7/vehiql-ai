"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/prisma";
import { getSiteContent } from "@/lib/get-site-content";
import { DEFAULT_CONTENT, type SiteContent } from "@/lib/site-content";

export type ShowroomDetails = { name: string; address: string; phone: string; email: string };

async function requireAdmin() {
	const { userId } = await auth();
	const user = userId ? await db.user.findUnique({ where: { clerk_user_id: userId } }) : null;
	if (user?.role !== "ADMIN") throw new Error("Unauthorized: Admin Access Required");
}

export async function getEditableContent() {
	await requireAdmin();
	const [content, info] = await Promise.all([getSiteContent(), db.dealership_Info.findFirst()]);
	const showroom: ShowroomDetails = {
		name: info?.name ?? "",
		address: info?.address ?? "",
		phone: info?.phone_number ?? "",
		email: info?.email ?? "",
	};
	return { content, showroom };
}

const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);
const number = (value: unknown, min: number, max: number, fallback: number) => {
	const n = Number(value);
	return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
};
const list = (value: unknown, max: number) =>
	(Array.isArray(value) ? value : []).map((item) => text(item, max)).filter(Boolean);

export async function saveSiteContent(input: SiteContent, showroom: ShowroomDetails) {
	try {
		await requireAdmin();

		const details = {
			name: text(showroom.name, 80),
			address: text(showroom.address, 240),
			phone_number: text(showroom.phone, 30),
			email: text(showroom.email, 120),
		};
		if (Object.values(details).some((value) => !value)) {
			return { success: false as const, error: "Fill in all four showroom details" };
		}

		const budgetLow = number(input.budgetLow, 1, 100_000, 0);
		const budgetHigh = number(input.budgetHigh, 1, 100_000, 0);
		if (!budgetLow || budgetHigh <= budgetLow) {
			return { success: false as const, error: "The higher budget must be above the lower one" };
		}

		const data: SiteContent = {
			heroLine1: text(input.heroLine1, 30),
			heroLine2: text(input.heroLine2, 20),
			heroHighlight: text(input.heroHighlight, 20),
			heroText: text(input.heroText, 240),
			budgetLow,
			budgetHigh,
			budgets: DEFAULT_CONTENT.budgets.map((_, i) => ({
				name: text(input.budgets?.[i]?.name, 30),
				note: text(input.budgets?.[i]?.note, 90),
			})),
			steps: DEFAULT_CONTENT.steps.map((_, i) => ({
				title: text(input.steps?.[i]?.title, 30),
				text: text(input.steps?.[i]?.text, 160),
			})),
			faqs: (input.faqs ?? [])
				.map((faq) => ({ question: text(faq.question, 160), answer: text(faq.answer, 800) }))
				.filter((faq) => faq.question && faq.answer)
				.slice(0, 20),
			loanRate: number(input.loanRate, 0.1, 25, DEFAULT_CONTENT.loanRate),
			advisorStarters: list(input.advisorStarters, 60).slice(0, 3),
			footerTitle: text(input.footerTitle, 40),
			footerText: text(input.footerText, 160),
			footerCredit: text(input.footerCredit, 80),
		};

		const existing = await db.dealership_Info.findFirst();
		if (existing) await db.dealership_Info.update({ where: { id: existing.id }, data: details });
		else await db.dealership_Info.create({ data: details });

		await db.siteContent.upsert({ where: { id: "site" }, create: { id: "site", data }, update: { data } });

		revalidatePath("/", "layout");
		return { success: true as const };
	} catch (error) {
		console.error("Could not save site content:", error);
		return { success: false as const, error: error instanceof Error ? error.message : "Could not save" };
	}
}
