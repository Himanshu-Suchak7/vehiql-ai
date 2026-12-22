"use server";
import { withoutDashes } from "@/lib/plain-text";
import { slugify } from "@/lib/car-path";
import { askGemini } from "@/lib/gemini";
import { requireAdmin } from "@/lib/require-admin";
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/prisma';
import { v4 as uuidv4 } from "uuid";
import { revalidatePath } from "next/cache";
import { serializeCarData } from "@/lib/helper";
import { parseSpecs, type SpecValues } from "@/lib/specs";
import { deleteCarImages, uploadCarImages } from "@/lib/storage";

// Every action here is admin-only. Server actions are public endpoints, so the
// admin layout's check does not protect them.
// Function to convert image to base64
async function fileToBase64(file: File | Blob) {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    return buffer.toString("base64");
}

export async function processCarImageWithAI(file: File) {
    try {
        await requireAdmin();

        // check if gemini api is available or not
        if (!process.env.GEMINI_API_KEY) {
            throw new Error("Gemini API is not configured properly")
        }
        
        const base64Image = await fileToBase64(file);

        const imagePart = {
            inlineData: {
                data: base64Image,
                mimeType: file.type,
            },
        };

        const prompt = ` Analyze this car image and extract the following information:
      1. Make (manufacturer)
      2. Model
      3. Year (approximately) (important: must be a string containing 4-digit year (e.g., "2025") )
      4. Color
      5. Body type (SUV, Sedan, Hatchback, etc.)
      6. Mileage
      7. Fuel type (your best guess)
      8. Transmission type (your best guess)
      9. Price (your best guess and the on-road used or new price in India, must be in Indian rupees, no range and no ₹ symbol appended also must be in string (e.g., "850000"))
      9. Short Description as to be added to a car listing
      10. Performance specs for this make, model and year: engine, power in hp, torque in Nm, 0-100 km/h time in seconds, top speed in km/h, and drivetrain (one of FWD, RWD, AWD, 4x4). Leave a value as "" when you are not sure.

      Format your response as a clean JSON object with these fields:
      {
        "make": "",
        "model": "",
        "year": 0000,
        "color": "",
        "price": "",
        "mileage": "",
        "bodyType": "",
        "fuelType": "",
        "transmission": "",
        "description": "",
        "engine": "",
        "horsepower": "",
        "torque_nm": "",
        "zero_to_hundred": "",
        "top_speed_kmh": "",
        "drivetrain": "",
        "confidence": 0.0
      }

      For confidence, provide a value between 0 and 1 representing how confident you are in your overall identification.
      Only respond with the JSON object, nothing else.
    `;

        const result = await askGemini([imagePart, prompt]);
        const response = await result.response;
        const text = response.text();
        const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();

        try {
            const carDetails = JSON.parse(withoutDashes(cleanedText));
            const requiredFields = [
                "make",
                "model",
                "year",
                "color",
                "bodyType",
                "price",
                "mileage",
                "fuelType",
                "transmission",
                "description",
                "confidence",
            ];
            const missingFields = requiredFields.filter(
                (field) => !(field in carDetails)
            );

            if (missingFields.length > 0) {
                throw new Error(
                    `AI Response missing required fields: ${missingFields.join(", ")}`
                )
            }

            return {
                success: true,
                data: carDetails,
            }
        } catch (parseError) {
            console.log("Failed to parse AI response:", parseError);
            return {
                success: false,
                error: "Failed to parse AI response",
            }
        }
    } catch (error) {
        throw new Error("Gemini API Error: " + error.message);
    }
}

export async function addCar({ carData, images }) {
    try {
        await requireAdmin();

        const carId = uuidv4();
        const imageUrls = await uploadCarImages(carId, images);

        if (imageUrls.length === 0) {
            throw new Error("No valid images were uploaded.");
        }

        // Add the car to the database
        // A second car of the same year, make and model gets a number after it.
        const base = slugify(carData.year, carData.make, carData.model);
        let slug = base;
        for (let n = 2; await db.cars.findUnique({ where: { slug } }); n++) slug = `${base}-${n}`;

        const car = await db.cars.create({
            data: {
                id: carId, // Use the same ID we used for the folder
                slug,
                make: carData.make,
                model: carData.model,
                year: carData.year,
                price: carData.price,
                mileage: carData.mileage,
                color: carData.color,
                fuel_type: carData.fuelType,
                transmission: carData.transmission,
                body_type: carData.bodyType,
                seating_capacity: carData.seats,
                ...parseSpecs(carData),
                description: carData.description,
                status: carData.status,
                featured: carData.featured,
                images: imageUrls, // Store the array of image URLs
            },
        });

        revalidatePath('/admin/cars');

        return {
            success: true,
        }
    } catch (error) {
        throw new Error("Error adding car: " + error.message);
    }
}

export async function getCars(search = "") {
    try {
        await requireAdmin();

        let where: any = {};

        if (search) {
            where.OR = [
                { make: {contains: search, mode: "insensitive"}},
                { model: {contains: search, mode: "insensitive"}},
                {color:{contains: search, mode:"insensitive"}},
            ]
        }

        const cars = await db.cars.findMany({
            where,
            orderBy: {created_at: "desc"},
        })
        const serializedCars = cars.map((car) => serializeCarData(car))

        return {
            success: true,
            data: serializedCars,
        }
    } catch (error) {
        console.error("Error Fetching Cars: ", error);
        return {
            success: false,
            error: error.message,
        }
    }
}

export async function deleteCar(id) {
    try {
    await requireAdmin();

        // First, fetch the car to get its images
        const car = await db.cars.findUnique({
            where: {id},
            select: {images: true},
        });
        if (!car) {
            return {
                success: false,
                error: "Car not found",
            };
        }

        // Delete the car from database
        await db.cars.delete({
            where: {id},
        });

        await deleteCarImages(car.images);

        revalidatePath("/admin/cars");
        return {
            success: true,
        };
        } catch (error) {
        console.error("Error deleting car:", error);
        return {
            success: false,
            error: error.message,
        }
    }
}

export async function updateCarStatus(id, {status, featured}) {
    try {    
        await requireAdmin();
            const updateData: any = {};

            if(status !== undefined) {
                updateData.status = status;
            }
            if (featured !== undefined) {
                updateData.featured = featured;
            }

            // Update the car
            await db.cars.update({
                where: {id},
                data: updateData,
            })

            revalidatePath("/admin/cars")

            return {
                success: true,
            };
    } catch (error) {
        console.error("Error updating car status: ", error)
        return {
            success: false,
            error: error.message,
        }
    }
}
export async function updateCarSpecs(id: string, specs: SpecValues) {
    await requireAdmin();

    await db.cars.update({ where: { id }, data: parseSpecs(specs) });

    revalidatePath("/admin/cars");
    revalidatePath("/cars/[id]", "page");

    return { success: true };
}
