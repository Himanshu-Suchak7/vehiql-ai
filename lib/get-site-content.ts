import { cache } from "react";
import { db } from "@/lib/prisma";
import { DEFAULT_CONTENT, type SiteContent } from "@/lib/site-content";

// Saved content over the defaults. Read once per request.
export const getSiteContent = cache(async (): Promise<SiteContent> => {
	try {
		const row = await db.siteContent.findUnique({ where: { id: "site" } });
		return { ...DEFAULT_CONTENT, ...(row?.data as Partial<SiteContent> | undefined) };
	} catch (error) {
		console.error("Could not load site content:", error);
		return DEFAULT_CONTENT;
	}
});
