// Performance specs: one list drives the admin inputs, the car page and compare.
// Every spec is optional; a car without them simply shows none.

export const DRIVETRAINS = ["FWD", "RWD", "AWD", "4x4"] as const;

export const SPEC_FIELDS = [
	{ key: "engine", label: "Engine", unit: "", kind: "text", placeholder: "e.g. 2.0L turbo petrol" },
	{ key: "horsepower", label: "Power", unit: "hp", kind: "int", placeholder: "e.g. 276", max: 3000 },
	{ key: "torque_nm", label: "Torque", unit: "Nm", kind: "int", placeholder: "e.g. 392", max: 5000 },
	{ key: "zero_to_hundred", label: "0–100 km/h", unit: "s", kind: "decimal", placeholder: "e.g. 5.3", max: 120 },
	{ key: "top_speed_kmh", label: "Top speed", unit: "km/h", kind: "int", placeholder: "e.g. 250", max: 600 },
	{ key: "drivetrain", label: "Drivetrain", unit: "", kind: "drivetrain", placeholder: "Select drivetrain" },
] as const;

export type SpecKey = (typeof SPEC_FIELDS)[number]["key"];
export type SpecValues = Partial<Record<SpecKey, string | number | null>>;

export function pickSpecs(car: SpecValues): SpecValues {
	return Object.fromEntries(SPEC_FIELDS.map((field) => [field.key, car[field.key]]));
}

export function formatSpec(car: SpecValues, key: SpecKey) {
	const value = car[key];
	if (value === null || value === undefined || value === "") return null;
	const unit = SPEC_FIELDS.find((field) => field.key === key)!.unit;
	return unit ? `${value} ${unit}` : String(value);
}

// Turns whatever a form or the AI sent into column values. Blank or unusable
// input becomes null rather than a wrong number.
export function parseSpecs(input: SpecValues) {
	const text = (value: unknown) => String(value ?? "").trim();
	const number = (value: unknown, max: number, whole: boolean) => {
		const parsed = Number(text(value));
		if (!Number.isFinite(parsed) || parsed <= 0 || parsed > max) return null;
		return whole ? Math.round(parsed) : Math.round(parsed * 10) / 10;
	};
	const drivetrain = text(input.drivetrain);

	return {
		engine: text(input.engine).slice(0, 80) || null,
		horsepower: number(input.horsepower, 3000, true),
		torque_nm: number(input.torque_nm, 5000, true),
		zero_to_hundred: number(input.zero_to_hundred, 120, false),
		top_speed_kmh: number(input.top_speed_kmh, 600, true),
		drivetrain: DRIVETRAINS.find((option) => option === drivetrain) ?? null,
	};
}
