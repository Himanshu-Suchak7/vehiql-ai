import fs from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase";

const BUCKET_NAME = "car-images";

function getStorageProvider(): "local" | "supabase" {
	const configured = process.env.STORAGE_PROVIDER?.trim().toLowerCase();
	if (configured === "local" || configured === "supabase") {
		return configured;
	}
	return process.env.NODE_ENV === "production" ? "supabase" : "local";
}

function getLocalUploadsConfig() {
	const rawDir = process.env.LOCAL_UPLOADS_DIR?.trim() || "public/uploads";
	const normalizedDir = rawDir.replace(/\\/g, "/").replace(/\/+$/, "");
	const absoluteBaseDir = path.resolve(/*turbopackIgnore: true*/ process.cwd(), normalizedDir);

	// Files under `public/...` are served by Next.js without the `public` prefix.
	const urlPrefix = normalizedDir.startsWith("public/")
		? `/${normalizedDir.slice("public/".length)}`
		: normalizedDir === "public"
			? ""
			: `/${normalizedDir}`;

	return { absoluteBaseDir, urlPrefix };
}

function parseBase64Image(base64Data: string) {
	if (!base64Data || !base64Data.startsWith("data:image/")) {
		return null;
	}
	const base64 = base64Data.split(",")[1];
	if (!base64) return null;

	const mimeMatch = base64Data.match(/data:image\/([a-zA-Z0-9]+);/);
	const fileExtension = mimeMatch ? mimeMatch[1] : "jpeg";

	return {
		buffer: Buffer.from(base64, "base64"),
		fileExtension,
	};
}

export async function uploadCarImages(
	carId: string,
	images: string[]
): Promise<string[]> {
	const provider = getStorageProvider();
	const folderPath = `cars/${carId}`;
	const imageUrls: string[] = [];

	if (provider === "local") {
		const { absoluteBaseDir, urlPrefix } = getLocalUploadsConfig();
		const targetDir = path.join(absoluteBaseDir, "cars", carId);
		await fs.mkdir(targetDir, { recursive: true });

		for (let i = 0; i < images.length; i++) {
			const parsed = parseBase64Image(images[i]);
			if (!parsed) {
				console.warn("Skipping invalid image data");
				continue;
			}

			const fileName = `image-${Date.now()}-${i}.${parsed.fileExtension}`;
			const targetFile = path.join(targetDir, fileName);
			await fs.writeFile(targetFile, parsed.buffer);

			imageUrls.push(`${urlPrefix}/cars/${carId}/${fileName}`);
		}

		return imageUrls;
	}

	const cookieStore = cookies();
	const supabase = await createClient(cookieStore);

	for (let i = 0; i < images.length; i++) {
		const parsed = parseBase64Image(images[i]);
		if (!parsed) {
			console.warn("Skipping invalid image data");
			continue;
		}

		const fileName = `image-${Date.now()}-${i}.${parsed.fileExtension}`;
		const filePath = `${folderPath}/${fileName}`;

		const { error } = await supabase.storage
			.from(BUCKET_NAME)
			.upload(filePath, parsed.buffer, {
				contentType: `image/${parsed.fileExtension}`,
			});

		if (error) {
			console.error("Error uploading image:", error);
			throw new Error(`Failed to upload image: ${error.message}`);
		}

		const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET_NAME}/${filePath}`;
		imageUrls.push(publicUrl);
	}

	return imageUrls;
}

export async function deleteCarImages(imageUrls: string[]): Promise<void> {
	if (!imageUrls || imageUrls.length === 0) return;

	const { absoluteBaseDir, urlPrefix } = getLocalUploadsConfig();
	const localPrefix = `${urlPrefix}/`;
	const localUrls = imageUrls.filter((url) => url.startsWith(localPrefix));
	const remoteUrls = imageUrls.filter((url) => !url.startsWith(localPrefix));

	for (const url of localUrls) {
		const relativePart = url.slice(localPrefix.length);
		const filePath = path.resolve(/*turbopackIgnore: true*/ absoluteBaseDir, relativePart);
		if (!filePath.startsWith(absoluteBaseDir)) continue;

		try {
			await fs.unlink(filePath);
		} catch (err: any) {
			if (err?.code !== "ENOENT") {
				console.error("Error deleting local image:", err);
			}
		}
	}

	if (remoteUrls.length > 0 && process.env.NEXT_PUBLIC_SUPABASE_URL) {
		try {
			const cookieStore = cookies();
			const supabase = await createClient(cookieStore);
			const filePaths = remoteUrls
				.map((imageUrl) => {
					const url = new URL(imageUrl);
					const pathMatch = url.pathname.match(/\/car-images\/(.*)/);
					return pathMatch ? pathMatch[1] : null;
				})
				.filter((p): p is string => Boolean(p));

			if (filePaths.length > 0) {
				const { error } = await supabase.storage
					.from(BUCKET_NAME)
					.remove(filePaths);
				if (error) {
					console.error("Error deleting Supabase images:", error);
				}
			}
		} catch (storageError) {
			console.error("Error with Supabase storage operations:", storageError);
		}
	}
}
