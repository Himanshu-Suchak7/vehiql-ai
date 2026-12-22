export const CONDITIONS = ["Excellent", "Good", "Fair", "Needs work"] as const;

export const MAX_PHOTOS = 4;
// Characters of a base64 data URL. The browser shrinks photos well below this,
// which keeps four of them inside the 1 MB server action limit.
export const MAX_PHOTO_CHARS = 240_000;

export type TradeInInput = {
	make: string;
	model: string;
	year: string;
	mileage: string;
	condition: string;
	phone: string;
	notes: string;
	photos: string[];
};

export function parseTradeIn(input: TradeInInput) {
	const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);
	const make = text(input?.make, 40);
	const model = text(input?.model, 60);
	const year = Number(text(input?.year, 4));
	const mileage = Number(text(input?.mileage, 7));
	const condition = CONDITIONS.find((c) => c === input?.condition);
	const photos = Array.isArray(input?.photos) ? input.photos : [];

	if (!make || !model) return { error: "Add the make and model." };
	if (!Number.isInteger(year) || year < 1950 || year > new Date().getFullYear() + 1) {
		return { error: "Enter a valid year." };
	}
	if (!text(input.mileage, 7) || !Number.isInteger(mileage) || mileage < 0) {
		return { error: "Enter the mileage as a whole number." };
	}
	if (!condition) return { error: "Choose the condition." };
	const badPhoto = photos.some(
		(p) =>
			typeof p !== "string" ||
			!p.startsWith("data:image/jpeg;base64,") ||
			p.length > MAX_PHOTO_CHARS
	);
	if (photos.length < 1 || photos.length > MAX_PHOTOS || badPhoto) {
		return { error: `Add 1 to ${MAX_PHOTOS} photos.` };
	}

	return {
		data: {
			make,
			model,
			year,
			mileage,
			condition,
			phone: text(input.phone, 30) || null,
			notes: text(input.notes, 500) || null,
		},
		photos,
	};
}
