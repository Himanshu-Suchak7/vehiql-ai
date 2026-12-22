import { PrismaClient } from "../lib/generated/prisma/index.js";

const prisma = new PrismaClient();

const DEFAULT_WORKING_HOURS = [
	{ day_of_week: "MONDAY", open_time: "09:00", close_time: "18:00", is_open: true },
	{ day_of_week: "TUESDAY", open_time: "09:00", close_time: "18:00", is_open: true },
	{ day_of_week: "WEDNESDAY", open_time: "09:00", close_time: "18:00", is_open: true },
	{ day_of_week: "THURSDAY", open_time: "09:00", close_time: "18:00", is_open: true },
	{ day_of_week: "FRIDAY", open_time: "09:00", close_time: "18:00", is_open: true },
	{ day_of_week: "SATURDAY", open_time: "10:00", close_time: "16:00", is_open: true },
	{ day_of_week: "SUNDAY", open_time: "10:00", close_time: "16:00", is_open: false },
];

const INITIAL_CARS = [
	{
		make: "Toyota",
		model: "Camry",
		year: 2023,
		price: 28999,
		mileage: 15000,
		color: "White",
		fuel_type: "Petrol",
		transmission: "Automatic",
		body_type: "Sedan",
		seating_capacity: 5,
		description:
			"Well-maintained 2023 Toyota Camry with smooth automatic transmission, spacious cabin, and advanced safety features.",
		status: "AVAILABLE",
		featured: true,
		images: ["/1.png"],
	},
	{
		make: "Honda",
		model: "Civic",
		year: 2023,
		price: 26499,
		mileage: 12000,
		color: "Blue",
		fuel_type: "Petrol",
		transmission: "Manual",
		body_type: "Sedan",
		seating_capacity: 5,
		description:
			"Sporty 2023 Honda Civic with crisp manual transmission, excellent fuel economy, and modern infotainment.",
		status: "AVAILABLE",
		featured: true,
		images: ["/2.webp"],
	},
	{
		make: "Tesla",
		model: "Model 3",
		year: 2022,
		price: 42999,
		mileage: 8000,
		color: "Red",
		fuel_type: "Electric",
		transmission: "Automatic",
		body_type: "Sedan",
		seating_capacity: 5,
		description:
			"Zero-emission 2022 Tesla Model 3 with instant torque, autopilot hardware, and minimalist glass-roof interior.",
		status: "AVAILABLE",
		featured: true,
		images: ["/3.jpg"],
	},
];

async function seedDefaultAdmin() {
	const adminEmail = process.env.ADMIN_EMAIL?.trim();
	const adminPassword = process.env.ADMIN_PASSWORD;
	const clerkSecret = process.env.CLERK_SECRET_KEY;

	if (!adminEmail) {
		console.log("ADMIN_EMAIL not set. Skipping default admin seed.");
		return;
	}

	if (!clerkSecret || clerkSecret.includes("your_secret_key")) {
		console.log(
			`CLERK_SECRET_KEY not configured yet. Sign up with ${adminEmail} after configuring Clerk to auto-receive ADMIN role.`
		);
		return;
	}

	const headers = {
		Authorization: `Bearer ${clerkSecret}`,
		"Content-Type": "application/json",
	};

	const listRes = await fetch(
		`https://api.clerk.com/v1/users?email_address=${encodeURIComponent(adminEmail)}`,
		{ headers }
	);

	if (!listRes.ok) {
		console.warn(
			`Could not query Clerk API (${listRes.status}). Skipping Clerk admin creation.`
		);
		return;
	}

	const existingUsers = await listRes.json();
	let clerkUser = Array.isArray(existingUsers) ? existingUsers[0] : null;

	if (!clerkUser) {
		if (!adminPassword) {
			console.warn(
				"ADMIN_PASSWORD not set. Cannot create Clerk user automatically."
			);
			return;
		}

		const createRes = await fetch("https://api.clerk.com/v1/users", {
			method: "POST",
			headers,
			body: JSON.stringify({
				email_address: [adminEmail],
				password: adminPassword,
				first_name: "Admin",
				last_name: "User",
			}),
		});

		if (!createRes.ok) {
			const errBody = await createRes.text();
			console.warn(
				`Failed to create Clerk admin user (${createRes.status}): ${errBody}`
			);
			return;
		}

		clerkUser = await createRes.json();
		console.log(`Created Clerk admin user for ${adminEmail}.`);
	}

	await prisma.user.upsert({
		where: { email: adminEmail },
		update: {
			clerk_user_id: clerkUser.id,
			role: "ADMIN",
		},
		create: {
			clerk_user_id: clerkUser.id,
			email: adminEmail,
			name: "Admin User",
			role: "ADMIN",
		},
	});
	console.log(`Ensured ADMIN user in database for ${adminEmail}.`);
}

async function main() {
	// 1. Seed Dealership_Info + Working_Hours idempotently
	const existingDealership = await prisma.dealership_Info.findFirst({
		include: { working_hours: true },
	});

	if (!existingDealership) {
		await prisma.dealership_Info.create({
			data: {
				working_hours: {
					create: DEFAULT_WORKING_HOURS,
				},
			},
		});
		console.log("Seeded default Dealership_Info and Working_Hours.");
	} else if (existingDealership.working_hours.length === 0) {
		await prisma.working_hours.createMany({
			data: DEFAULT_WORKING_HOURS.map((wh) => ({
				...wh,
				dealership_id: existingDealership.id,
			})),
		});
		console.log("Seeded missing Working_Hours for existing Dealership_Info.");
	} else {
		console.log("Dealership_Info and Working_Hours already present. Skipping.");
	}

	// 2. Seed initial Cars if inventory is empty
	const carCount = await prisma.cars.count();
	if (carCount === 0) {
		await prisma.cars.createMany({
			data: INITIAL_CARS,
		});
		console.log(`Seeded ${INITIAL_CARS.length} initial cars.`);
	} else {
		console.log(`Cars table already has ${carCount} record(s). Skipping.`);
	}

	// 3. Seed default Admin user (if ADMIN_EMAIL & CLERK_SECRET_KEY are set)
	await seedDefaultAdmin();
}

main()
	.catch((error) => {
		console.error("Seed failed:", error);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
