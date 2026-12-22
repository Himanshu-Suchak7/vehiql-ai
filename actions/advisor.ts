"use server";

import { withoutDashes } from "@/lib/plain-text";
import { SchemaType, type ModelParams } from "@google/generative-ai";
import { request } from "@arcjet/next";

import { advisorLimit } from "@/lib/arcjet";
import { askGemini } from "@/lib/gemini";
import { formatCurrency } from "@/lib/helper";
import { serializeCarData } from "@/lib/helper";
import { db } from "@/lib/prisma";
import { pickSpecs } from "@/lib/specs";

export type AdvisorMessage = { role: "user" | "model"; text: string };

export type AdvisorCar = {
	slug: string | null;
	id: string;
	name: string;
	price: number;
	image: string | null;
};

export type AdvisorAnswer =
	| { success: true; reply: string; cars: AdvisorCar[] }
	| { success: false; error: string };

const INSTRUCTIONS = `You are the car advisor of the Vehiql showroom.
Recommend only cars from INVENTORY, the JSON list of everything in stock. Never mention a car that is not in it as available.
The showroom is in India. Prices are already written in Indian rupees: copy a price exactly as INVENTORY shows it and never convert or round it and the mileage field is kilometres driven. A spec that is null is unknown: never guess it.
Put the id of every car you recommend in carIds, best first, at most 3.
If nothing in stock fits, say so plainly, leave carIds empty, and offer the closest alternative only if it is honestly close.
Answer in the language the buyer writes in, in under 60 words, without markdown.
Stay on buying a car from this showroom.`;

// The history comes from the browser, so it is cut to size before use.
function clean(messages: AdvisorMessage[]) {
	const history = (Array.isArray(messages) ? messages : [])
		.slice(-8)
		.map((m) => ({
			role: m?.role === "model" ? ("model" as const) : ("user" as const),
			text: String(m?.text ?? "").trim().slice(0, 500),
		}))
		.filter((m) => m.text);
	while (history[0]?.role === "model") history.shift();
	return history;
}

export async function askAdvisor(messages: AdvisorMessage[]): Promise<AdvisorAnswer> {
	const history = clean(messages);
	if (history.at(-1)?.role !== "user") {
		return { success: false, error: "Ask a question first." };
	}

	try {
		const decision = await advisorLimit.protect(await request(), { requested: 1 });
		if (decision.isDenied()) {
			return {
				success: false,
				error: decision.reason.isRateLimit()
					? "You have asked a lot in a short time. Try again in a few minutes."
					: "That request was blocked.",
			};
		}

		if (!process.env.GEMINI_API_KEY) {
			return { success: false, error: "The advisor is not set up yet." };
		}

		const stock = await db.cars.findMany({
			where: { status: "AVAILABLE" },
			orderBy: { created_at: "desc" },
			take: 150,
		});
		const inventory = stock.map((car) => ({
			id: car.id,
			name: `${car.year} ${car.make} ${car.model}`,
			price: formatCurrency(Number(car.price)),
			mileage: car.mileage,
			fuel: car.fuel_type,
			transmission: car.transmission,
			body: car.body_type,
			seats: car.seating_capacity,
			color: car.color,
			...pickSpecs(car),
		}));

		const config: Omit<ModelParams, "model"> = {
			systemInstruction: `${INSTRUCTIONS}\n\nINVENTORY:\n${JSON.stringify(inventory)}`,
			generationConfig: {
				responseMimeType: "application/json",
				responseSchema: {
					type: SchemaType.OBJECT,
					properties: {
						reply: { type: SchemaType.STRING },
						carIds: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
					},
					required: ["reply", "carIds"],
				},
			},
		};
		const result = await askGemini(
			{ contents: history.map((m) => ({ role: m.role, parts: [{ text: m.text }] })) },
			config
		);
		const answer = JSON.parse(result.response.text());

		// Only ids that are really in stock become links.
		const ids: unknown[] = Array.isArray(answer.carIds) ? answer.carIds : [];
		const cars = [...new Set(ids)].slice(0, 3).flatMap((id) => {
			const car = stock.find((c) => c.id === id);
			if (!car) return [];
			const { price, images } = serializeCarData(car);
			return [
				{
					id: car.id,
					slug: car.slug,
					name: `${car.year} ${car.make} ${car.model}`,
					price,
					image: images?.[0] ?? null,
				},
			];
		});

		return { success: true, reply: withoutDashes(String(answer.reply ?? "")), cars };
	} catch (error) {
		console.error("Advisor failed:", error);
		return { success: false, error: "The advisor could not answer just now. Try again." };
	}
}
