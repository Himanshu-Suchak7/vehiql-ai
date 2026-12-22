// "2024 Hyundai Creta" becomes 2024-hyundai-creta. Keep in step with the SQL
// in the add_car_slug migration and with prisma/seed-india.mjs.
export const slugify = (...parts: (string | number)[]) =>
	parts
		.join("-")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");

export const carPath = (car: { id: string; slug?: string | null }) => `/cars/${car.slug ?? car.id}`;
export const testDrivePath = (car: { id: string; slug?: string | null }) =>
	`/test-drive/${car.slug ?? car.id}`;
