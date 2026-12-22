// Everything on the public pages that an admin can change under Admin > Site content.
// These are the values shown until something is saved. Safe to import in the browser.
export const DEFAULT_CONTENT = {
	heroLine1: "Drive what",
	heroLine2: "you",
	heroHighlight: "dreamed.",
	heroText: "A first hatchback or a flagship SUV. See it, compare it and book the test drive online.",
	// Budget band boundaries, in lakh rupees.
	budgetLow: 10,
	budgetHigh: 40,
	budgets: [
		{ name: "Smart buys", note: "Hatchbacks and compact SUVs that are easy to own" },
		{ name: "Step up", note: "SUVs, electrics and better equipped sedans" },
		{ name: "Flagship", note: "Luxury and performance" },
	],
	steps: [
		{ title: "Find it", text: "Search by name, budget, body type or a photo." },
		{ title: "Drive it", text: "Choose a time slot and book the test drive online." },
		{ title: "Own it", text: "Check the monthly payment, trade in your old car and talk to us." },
	],
	faqs: [
	  {
	    question: "How does the test drive booking work?",
	    answer:
	      "Simply find a car you're interested in, click the 'Test Drive' button, and select an available time slot. Our system will confirm your booking and provide all necessary details.",
	  },
	  {
	    question: "Can I search for cars using an image?",
	    answer:
	      "Yes! Our AI-powered image search lets you upload a photo of a car you like, and we'll find similar models in our inventory.",
	  },
	  {
	    question: "Are all cars certified and verified?",
	    answer:
	      "All cars listed on our platform undergo a verification process. We are a trusted dealerships and verified private seller.",
	  },
	  {
	    question: "What happens after I book a test drive?",
	    answer:
	      "After booking, you'll receive a confirmation email with all the details. We will also contact you to confirm and provide any additional information.",
	  },
	],
	loanRate: 9,
	advisorStarters: ["A first car under ₹10 lakh", "Family SUV with automatic", "Something fun to drive"],
	footerTitle: "Selling yours?",
	footerText: "Send a few photos and get an estimated trade-in range.",
	footerCredit: "Built by Himanshu Suchak",
};

export type SiteContent = typeof DEFAULT_CONTENT;

const price = (lakh: number) => (lakh >= 100 ? `₹${lakh / 100} crore` : `₹${lakh} lakh`);

// The three budget bands, with the listing filter each one opens.
export function budgetBands({ budgetLow: low, budgetHigh: high, budgets }: SiteContent) {
	const bands = [
		{ range: `Under ${price(low)}`, query: `maxPrice=${low * 100_000}` },
		{ range: `${price(low)} to ${price(high)}`, query: `minPrice=${low * 100_000}&maxPrice=${high * 100_000}` },
		{ range: `Above ${price(high)}`, query: `minPrice=${high * 100_000}` },
	];
	return bands.map((band, i) => ({ ...budgets[i], ...band }));
}
