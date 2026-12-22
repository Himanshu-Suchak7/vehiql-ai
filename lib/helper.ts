import { CURRENCY, LOCALE } from "@/lib/india";

// Helper function to serialize car data
export const serializeCarData = (car: any, wishlisted = false) => {
	return {
		...car,
		price: car.price ? parseFloat(car.price.toString()) : 0,
		created_at: car.created_at?.toISOString(),
		updated_at: car.updated_at?.toISOString(),
		wishlisted,
		whislisted: wishlisted,
	};
};

export const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(LOCALE, {
        style: "currency",
        currency: CURRENCY,
        maximumFractionDigits: 0,
    }).format(amount);      
}