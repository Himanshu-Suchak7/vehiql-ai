import { GoogleGenerativeAI, type GenerateContentRequest, type ModelParams, type Part } from "@google/generative-ai";

// Tried in order until one answers. The aliases come first because numbered
// versions get retired; the numbered ones only cover a busy day, when the
// aliases return 503.
const MODELS: [name: string, timeout: number][] = [
	// A busy main model can hang rather than refuse, so it gets a short wait.
	["gemini-flash-latest", 8_000],
	["gemini-flash-lite-latest", 15_000],
	["gemini-3.5-flash-lite", 15_000],
	["gemini-3.1-flash-lite", 15_000],
];

// Every AI call goes through here, so none of them depends on one busy model.
export async function askGemini(
	request: GenerateContentRequest | (string | Part)[],
	config: Omit<ModelParams, "model"> = {}
) {
	const key = process.env.GEMINI_API_KEY;
	if (!key) throw new Error("Gemini API is not configured properly");
	const genAI = new GoogleGenerativeAI(key);

	let failure: unknown;
	for (const [model, timeout] of MODELS) {
		try {
			return await genAI.getGenerativeModel({ model, ...config }, { timeout }).generateContent(request);
		} catch (error) {
			failure = error;
		}
	}
	throw failure;
}
