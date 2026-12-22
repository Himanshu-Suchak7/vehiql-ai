// India comes first: rupees, lakh and crore grouping, kilometres. Change the
// market here when other countries are added.
export const LOCALE = "en-IN";
export const CURRENCY = "INR";

export const formatKm = (km: number) => `${km.toLocaleString(LOCALE)} km`;
