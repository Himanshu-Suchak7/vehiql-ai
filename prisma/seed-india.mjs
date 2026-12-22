// Demo stock for an Ahmedabad showroom. Safe to run again: a car that already
// exists is left as it is, so edits made in the admin panel are kept.
// Photos are linked from Wikimedia Commons and are representative of the model.
//
//   npm run db:seed:india        local database (.env.local)
//   npm run db:seed:india:prod   live database  (.env.production)
import { PrismaClient } from "../lib/generated/prisma/index.js";

const prisma = new PrismaClient();

const ADDRESS = "Vehiql Motors, S.G. Highway, Bodakdev, Ahmedabad, Gujarat 380054";
const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
const HOURS = DAYS.map((day_of_week) => ({
	day_of_week,
	open_time: day_of_week === "SUNDAY" ? "11:00" : "10:00",
	close_time: day_of_week === "SUNDAY" ? "17:00" : "20:00",
	is_open: true,
}));

const CARS = [
	{
		"id": "00000000-0000-4000-8000-000000000101",
		"make": "Maruti Suzuki",
		"model": "Swift",
		"year": 2024,
		"price": 725000,
		"mileage": 9500,
		"color": "Green",
		"fuel_type": "Petrol",
		"transmission": "Manual",
		"body_type": "Hatchback",
		"seating_capacity": 5,
		"engine": "1.2L petrol",
		"horsepower": 80,
		"torque_nm": 112,
		"zero_to_hundred": 12.5,
		"top_speed_kmh": 165,
		"drivetrain": "FWD",
		"featured": false,
		"description": "Single owner city hatchback, light clutch and very low running cost. Representative photo by Alexander Migl, CC BY-SA 4.0 from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Suzuki_Swift_%282024%29_hybrid_DSC_7922.jpg/1280px-Suzuki_Swift_%282024%29_hybrid_DSC_7922.jpg",
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Suzuki_Swift_%282024%29_hybrid_DSC_7924.jpg/1280px-Suzuki_Swift_%282024%29_hybrid_DSC_7924.jpg"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000102",
		"make": "Maruti Suzuki",
		"model": "Baleno CNG",
		"year": 2023,
		"price": 795000,
		"mileage": 22000,
		"color": "Blue",
		"fuel_type": "CNG",
		"transmission": "Manual",
		"body_type": "Hatchback",
		"seating_capacity": 5,
		"engine": "1.2L petrol with CNG",
		"horsepower": 76,
		"torque_nm": 99,
		"zero_to_hundred": 13.5,
		"top_speed_kmh": 160,
		"drivetrain": "FWD",
		"featured": false,
		"description": "Factory fitted CNG, roomy cabin and a big boot for a hatchback. Representative photo by Milind Kwatra, CC BY 3.0 from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/2022_Maruti_Suzuki_Baleno_Alpha_%28India%29_front_view.jpg/1280px-2022_Maruti_Suzuki_Baleno_Alpha_%28India%29_front_view.jpg"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000103",
		"make": "Tata",
		"model": "Punch",
		"year": 2022,
		"price": 640000,
		"mileage": 28000,
		"color": "Blue",
		"fuel_type": "Petrol",
		"transmission": "Manual",
		"body_type": "SUV",
		"seating_capacity": 5,
		"engine": "1.2L petrol",
		"horsepower": 85,
		"torque_nm": 113,
		"zero_to_hundred": 16,
		"top_speed_kmh": 150,
		"drivetrain": "FWD",
		"featured": false,
		"description": "Compact SUV with high seating and good ground clearance. Representative photo from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/2021_Tata_Punch_Creative_%28India%29_front_view_01.png/1280px-2021_Tata_Punch_Creative_%28India%29_front_view_01.png"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000104",
		"make": "Tata",
		"model": "Nexon",
		"year": 2019,
		"price": 690000,
		"mileage": 48000,
		"color": "Blue",
		"fuel_type": "Petrol",
		"transmission": "Manual",
		"body_type": "SUV",
		"seating_capacity": 5,
		"engine": "1.2L turbo petrol",
		"horsepower": 108,
		"torque_nm": 170,
		"zero_to_hundred": 12,
		"top_speed_kmh": 180,
		"drivetrain": "FWD",
		"featured": false,
		"description": "Sturdy compact SUV with a punchy turbo engine. Representative photo from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/Tata_Nexon_Blue_Dual_Tone.jpg/1280px-Tata_Nexon_Blue_Dual_Tone.jpg"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000105",
		"make": "Maruti Suzuki",
		"model": "Vitara Brezza",
		"year": 2018,
		"price": 665000,
		"mileage": 62000,
		"color": "Blue",
		"fuel_type": "Diesel",
		"transmission": "Manual",
		"body_type": "SUV",
		"seating_capacity": 5,
		"engine": "1.3L diesel",
		"horsepower": 89,
		"torque_nm": 200,
		"zero_to_hundred": 13,
		"top_speed_kmh": 170,
		"drivetrain": "FWD",
		"featured": false,
		"description": "Frugal diesel compact SUV, well looked after. Representative photo by Ank Kumar, CC BY-SA 4.0 from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Maruti_Suzuki%27s_Vitara_Brezza_ZDi_Plus_compact_SUV_%28Ank_Kumar%2C_Infosys_Limited%29_01.jpg/1280px-Maruti_Suzuki%27s_Vitara_Brezza_ZDi_Plus_compact_SUV_%28Ank_Kumar%2C_Infosys_Limited%29_01.jpg",
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Maruti_Suzuki%27s_Vitara_Brezza_ZDi_Plus_compact_SUV_%28Ank_Kumar%2C_Infosys_Limited%29_02.jpg/1280px-Maruti_Suzuki%27s_Vitara_Brezza_ZDi_Plus_compact_SUV_%28Ank_Kumar%2C_Infosys_Limited%29_02.jpg"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000106",
		"make": "Hyundai",
		"model": "i20",
		"year": 2023,
		"price": 875000,
		"mileage": 14000,
		"color": "Yellow",
		"fuel_type": "Petrol",
		"transmission": "Automatic",
		"body_type": "Hatchback",
		"seating_capacity": 5,
		"engine": "1.2L petrol",
		"horsepower": 87,
		"torque_nm": 115,
		"zero_to_hundred": 13,
		"top_speed_kmh": 170,
		"drivetrain": "FWD",
		"featured": false,
		"description": "Premium hatchback with automatic gearbox and touchscreen. Representative photo from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Hyundai_i20_%28III%2C_Facelift%29_%E2%80%93_f_11102025.jpg/1280px-Hyundai_i20_%28III%2C_Facelift%29_%E2%80%93_f_11102025.jpg"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000107",
		"make": "Honda",
		"model": "City",
		"year": 2022,
		"price": 1125000,
		"mileage": 31000,
		"color": "White",
		"fuel_type": "Petrol",
		"transmission": "Automatic",
		"body_type": "Sedan",
		"seating_capacity": 5,
		"engine": "1.5L i-VTEC petrol",
		"horsepower": 119,
		"torque_nm": 145,
		"zero_to_hundred": 11,
		"top_speed_kmh": 190,
		"drivetrain": "FWD",
		"featured": false,
		"description": "Smooth engine, CVT gearbox and a very comfortable back seat. Representative photo from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Honda_City_1.5_i-VTEC_V_%28VIII%2C_Facelift%29_%E2%80%93_f_22032025.jpg/1280px-Honda_City_1.5_i-VTEC_V_%28VIII%2C_Facelift%29_%E2%80%93_f_22032025.jpg"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000108",
		"make": "Volkswagen",
		"model": "Virtus",
		"year": 2023,
		"price": 1450000,
		"mileage": 18000,
		"color": "Red",
		"fuel_type": "Petrol",
		"transmission": "Automatic",
		"body_type": "Sedan",
		"seating_capacity": 5,
		"engine": "1.5L turbo petrol",
		"horsepower": 148,
		"torque_nm": 250,
		"zero_to_hundred": 9,
		"top_speed_kmh": 205,
		"drivetrain": "FWD",
		"featured": true,
		"description": "GT variant: quick, solid and great on the highway. Representative photo from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/2022_Volkswagen_Virtus_1.5_GT_%28India%29_front_view_02.png/1280px-2022_Volkswagen_Virtus_1.5_GT_%28India%29_front_view_02.png"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000109",
		"make": "Hyundai",
		"model": "Creta",
		"year": 2024,
		"price": 1695000,
		"mileage": 11000,
		"color": "White",
		"fuel_type": "Petrol",
		"transmission": "Automatic",
		"body_type": "SUV",
		"seating_capacity": 5,
		"engine": "1.5L petrol",
		"horsepower": 113,
		"torque_nm": 144,
		"zero_to_hundred": 12,
		"top_speed_kmh": 175,
		"drivetrain": "FWD",
		"featured": true,
		"description": "Latest shape Creta with sunroof and connected features. Representative photo by Captainmorlypogi1959, CC BY-SA 4.0 from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Hyundai_Creta_1.5_GLS_2024_%281%29.jpg/1280px-Hyundai_Creta_1.5_GLS_2024_%281%29.jpg"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000110",
		"make": "Kia",
		"model": "Seltos",
		"year": 2021,
		"price": 1240000,
		"mileage": 42000,
		"color": "Blue",
		"fuel_type": "Diesel",
		"transmission": "Automatic",
		"body_type": "SUV",
		"seating_capacity": 5,
		"engine": "1.5L turbo diesel",
		"horsepower": 113,
		"torque_nm": 250,
		"zero_to_hundred": 11.5,
		"top_speed_kmh": 175,
		"drivetrain": "FWD",
		"featured": false,
		"description": "Feature loaded diesel automatic, ideal for long drives. Representative photo by Alexander-93, CC BY-SA 4.0 from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/Kia_Seltos_IMG_9152.jpg/1280px-Kia_Seltos_IMG_9152.jpg"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000111",
		"make": "Mahindra",
		"model": "Thar",
		"year": 2022,
		"price": 1475000,
		"mileage": 26000,
		"color": "Red",
		"fuel_type": "Diesel",
		"transmission": "Manual",
		"body_type": "SUV",
		"seating_capacity": 4,
		"engine": "2.2L mHawk diesel",
		"horsepower": 130,
		"torque_nm": 300,
		"zero_to_hundred": 12.5,
		"top_speed_kmh": 155,
		"drivetrain": "4x4",
		"featured": true,
		"description": "Hard top 4x4, ready for weekends in the Rann and beyond. Representative photo from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Mahindra_Thar_SUV_in_%22Red_Rage%22_color_at_Ashiana_Brahmanda%2C_East_Singbhum_India_%28Ank_Kumar%2C_Infosys_limited%29_02_%28cropped%29.jpg/1280px-Mahindra_Thar_SUV_in_%22Red_Rage%22_color_at_Ashiana_Brahmanda%2C_East_Singbhum_India_%28Ank_Kumar%2C_Infosys_limited%29_02_%28cropped%29.jpg"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000112",
		"make": "Mahindra",
		"model": "XUV700",
		"year": 2022,
		"price": 2150000,
		"mileage": 33000,
		"color": "Blue",
		"fuel_type": "Diesel",
		"transmission": "Automatic",
		"body_type": "SUV",
		"seating_capacity": 7,
		"engine": "2.2L mHawk diesel",
		"horsepower": 182,
		"torque_nm": 450,
		"zero_to_hundred": 10,
		"top_speed_kmh": 190,
		"drivetrain": "FWD",
		"featured": true,
		"description": "Seven seater with big screens and strong highway performance. Representative photo from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/2021_Mahindra_XUV700_2.2_AX7_%28India%29_front_view.png/1280px-2021_Mahindra_XUV700_2.2_AX7_%28India%29_front_view.png"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000113",
		"make": "Toyota",
		"model": "Innova Hycross",
		"year": 2023,
		"price": 2750000,
		"mileage": 21000,
		"color": "Silver",
		"fuel_type": "Hybrid",
		"transmission": "Automatic",
		"body_type": "SUV",
		"seating_capacity": 7,
		"engine": "2.0L strong hybrid",
		"horsepower": 184,
		"torque_nm": 206,
		"zero_to_hundred": 9.5,
		"top_speed_kmh": 180,
		"drivetrain": "FWD",
		"featured": false,
		"description": "Quiet, spacious family hauler with excellent hybrid mileage. Representative photo from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Toyota_Innova_Zenix_2.0_V_%28III%29_%E2%80%93_f_22032025.jpg/1280px-Toyota_Innova_Zenix_2.0_V_%28III%29_%E2%80%93_f_22032025.jpg"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000114",
		"make": "Toyota",
		"model": "Fortuner",
		"year": 2021,
		"price": 3350000,
		"mileage": 54000,
		"color": "White",
		"fuel_type": "Diesel",
		"transmission": "Automatic",
		"body_type": "SUV",
		"seating_capacity": 7,
		"engine": "2.8L turbo diesel",
		"horsepower": 201,
		"torque_nm": 500,
		"zero_to_hundred": 10,
		"top_speed_kmh": 190,
		"drivetrain": "4x4",
		"featured": true,
		"description": "Full size 4x4 with proven reliability and strong resale. Representative photo by Andra Febrian, CC BY-SA 4.0 from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/2021_Toyota_Fortuner_SRZ_2.7_4x2_%28Indonesia%29_front_view_01.jpg/1280px-2021_Toyota_Fortuner_SRZ_2.7_4x2_%28Indonesia%29_front_view_01.jpg"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000115",
		"make": "BMW",
		"model": "3 Series",
		"year": 2022,
		"price": 3950000,
		"mileage": 24000,
		"color": "Grey",
		"fuel_type": "Petrol",
		"transmission": "Automatic",
		"body_type": "Sedan",
		"seating_capacity": 5,
		"engine": "2.0L turbo petrol",
		"horsepower": 255,
		"torque_nm": 400,
		"zero_to_hundred": 6.2,
		"top_speed_kmh": 250,
		"drivetrain": "RWD",
		"featured": true,
		"description": "Driver focused sports sedan in excellent condition. Representative photo by Alexander-93, CC BY-SA 4.0 from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/BMW_G20_%282022%29_IMG_7316.jpg/1280px-BMW_G20_%282022%29_IMG_7316.jpg"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000116",
		"make": "Mercedes-Benz",
		"model": "AMG C 43",
		"year": 2023,
		"price": 8900000,
		"mileage": 8000,
		"color": "Blue",
		"fuel_type": "Petrol",
		"transmission": "Automatic",
		"body_type": "Sedan",
		"seating_capacity": 5,
		"engine": "2.0L turbo petrol mild hybrid",
		"horsepower": 402,
		"torque_nm": 500,
		"zero_to_hundred": 4.6,
		"top_speed_kmh": 250,
		"drivetrain": "AWD",
		"featured": true,
		"description": "AMG performance sedan, barely run. Representative photo by Alexander-93, CC BY-SA 4.0 from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Mercedes-AMG_C_43_%28W206%29_IMG_7393.jpg/1280px-Mercedes-AMG_C_43_%28W206%29_IMG_7393.jpg"
		]
	},
	{
		"id": "00000000-0000-4000-8000-000000000117",
		"make": "Land Rover",
		"model": "Range Rover Autobiography",
		"year": 2023,
		"price": 26500000,
		"mileage": 9000,
		"color": "Gold",
		"fuel_type": "Diesel",
		"transmission": "Automatic",
		"body_type": "SUV",
		"seating_capacity": 5,
		"engine": "3.0L turbo diesel",
		"horsepower": 346,
		"torque_nm": 700,
		"zero_to_hundred": 6.3,
		"top_speed_kmh": 234,
		"drivetrain": "AWD",
		"featured": true,
		"description": "The flagship luxury SUV with rear lounge seating. Representative photo by Ethan Llamas, CC BY-SA 4.0 from Wikimedia Commons.",
		"images": [
			"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Range_Rover_L460_HSE_Sunset_Gold_01.jpg/1280px-Range_Rover_L460_HSE_Sunset_Gold_01.jpg"
		]
	}
];

async function main() {
	const info = await prisma.dealership_Info.findFirst({ include: { working_hours: true } });
	if (!info) {
		await prisma.dealership_Info.create({ data: { address: ADDRESS, working_hours: { create: HOURS } } });
	} else {
		// Only the placeholder address is replaced, never one you typed yourself.
		if (info.address.includes("Autoville")) {
			await prisma.dealership_Info.update({ where: { id: info.id }, data: { address: ADDRESS } });
		}
		if (info.working_hours.length === 0) {
			await prisma.working_Hours.createMany({ data: HOURS.map((h) => ({ ...h, dealership_id: info.id })) });
		}
	}

	let added = 0;
	for (const car of CARS) {
		if (await prisma.cars.findUnique({ where: { id: car.id } })) continue;
		await prisma.cars.create({ data: car });
		added++;
	}
	console.log(`Added ${added} cars, ${CARS.length - added} were already there.`);
}

main()
	.catch((error) => {
		console.error(error);
		process.exitCode = 1;
	})
	.finally(() => prisma.$disconnect());
