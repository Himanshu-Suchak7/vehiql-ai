// Example annual rate for on-page estimates. The buyer's bank sets the real one.
export const EXAMPLE_RATE = 9;

export function monthlyPayment(loan: number, years: number, rate = EXAMPLE_RATE) {
	const r = rate / 100 / 12;
	const months = years * 12;
	return (loan * r) / (1 - Math.pow(1 + r, -months));
}
