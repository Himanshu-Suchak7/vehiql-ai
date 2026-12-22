import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import pg from "pg";

const { Client } = pg;
const ROOT_DIR = process.cwd();
const ENV_PATH = path.join(ROOT_DIR, ".env.local");
const ENV_EXAMPLE_PATH = path.join(ROOT_DIR, ".env.local.example");

function parseEnvFile(filePath) {
	if (!fs.existsSync(filePath)) return {};
	const raw = fs.readFileSync(filePath, "utf8");
	const parsed = {};
	for (const line of raw.split(/\r?\n/)) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith("#")) continue;
		const eqIndex = trimmed.indexOf("=");
		if (eqIndex === -1) continue;
		const key = trimmed.slice(0, eqIndex).trim();
		let value = trimmed.slice(eqIndex + 1).trim();
		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) {
			value = value.slice(1, -1);
		}
		parsed[key] = value;
	}
	return parsed;
}

function quoteIdentifier(identifier) {
	if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(identifier)) {
		throw new Error(
			`Invalid database name "${identifier}". Use only letters, numbers, and underscores, starting with a letter or underscore.`
		);
	}
	return `"${identifier}"`;
}

function upsertEnvValue(content, key, value) {
	const line = `${key}="${value}"`;
	const regex = new RegExp(`^${key}=.*$`, "m");
	if (regex.test(content)) {
		return content.replace(regex, line);
	}
	const separator = content.length > 0 && !content.endsWith("\n") ? "\n" : "";
	return `${content}${separator}${line}\n`;
}

function writeDatabaseEnv(creds, connectionUrl) {
	let envContent = "";
	if (fs.existsSync(ENV_PATH)) {
		envContent = fs.readFileSync(ENV_PATH, "utf8");
	} else if (fs.existsSync(ENV_EXAMPLE_PATH)) {
		envContent = fs.readFileSync(ENV_EXAMPLE_PATH, "utf8");
		console.log("Created .env.local from .env.local.example");
	}

	envContent = upsertEnvValue(envContent, "DB_HOST", creds.host);
	envContent = upsertEnvValue(envContent, "DB_PORT", String(creds.port));
	envContent = upsertEnvValue(envContent, "DB_USER", creds.user);
	envContent = upsertEnvValue(envContent, "DB_PASSWORD", creds.password);
	envContent = upsertEnvValue(envContent, "DB_NAME", creds.dbName);
	envContent = upsertEnvValue(envContent, "DATABASE_URL", connectionUrl);
	envContent = upsertEnvValue(envContent, "DIRECT_URL", connectionUrl);
	fs.writeFileSync(ENV_PATH, envContent, "utf8");
	console.log("Updated DB_* and DATABASE_URL/DIRECT_URL in .env.local");
}

async function resolveCredentials() {
	const fileEnv = parseEnvFile(ENV_PATH);
	const merged = { ...fileEnv, ...process.env };

	const hasAllFromEnv =
		merged.DB_HOST &&
		merged.DB_PORT &&
		merged.DB_USER &&
		merged.DB_PASSWORD !== undefined &&
		merged.DB_PASSWORD !== "your_postgres_password" &&
		merged.DB_NAME;

	if (hasAllFromEnv) {
		console.log(
			`Using PostgreSQL credentials from .env.local (${merged.DB_USER}@${merged.DB_HOST}:${merged.DB_PORT}/${merged.DB_NAME})`
		);
		return {
			host: merged.DB_HOST,
			port: Number(merged.DB_PORT),
			user: merged.DB_USER,
			password: merged.DB_PASSWORD,
			dbName: merged.DB_NAME,
		};
	}

	const rl = readline.createInterface({ input, output });
	try {
		console.log("\n=== Vehiql AI Local Database Initialization ===");
		const host =
			(await rl.question(`PostgreSQL Host [${merged.DB_HOST || "localhost"}]: `)).trim() ||
			merged.DB_HOST ||
			"localhost";
		const portRaw =
			(await rl.question(`PostgreSQL Port [${merged.DB_PORT || "5432"}]: `)).trim() ||
			merged.DB_PORT ||
			"5432";
		const user =
			(await rl.question(`PostgreSQL Username [${merged.DB_USER || "postgres"}]: `)).trim() ||
			merged.DB_USER ||
			"postgres";
		const password = await rl.question("PostgreSQL Password [postgres]: ");
		const dbName =
			(await rl.question(`Database Name [${merged.DB_NAME || "vehiql_ai"}]: `)).trim() ||
			merged.DB_NAME ||
			"vehiql_ai";

		return {
			host,
			port: Number(portRaw),
			user,
			password: password === "" ? "postgres" : password,
			dbName,
		};
	} finally {
		rl.close();
	}
}

async function ensureDatabaseExists({ host, port, user, password, dbName }) {
	const safeDbName = quoteIdentifier(dbName);
	const client = new Client({
		host,
		port,
		user,
		password,
		database: "postgres",
	});

	await client.connect();
	try {
		const res = await client.query(
			"SELECT 1 FROM pg_database WHERE datname = $1",
			[dbName]
		);

		if (res.rowCount && res.rowCount > 0) {
			console.log(`Database "${dbName}" already exists. Using existing database.`);
		} else {
			await client.query(`CREATE DATABASE ${safeDbName}`);
			console.log(`Created database "${dbName}".`);
		}
	} finally {
		await client.end();
	}
}

async function main() {
	const creds = await resolveCredentials();
	await ensureDatabaseExists(creds);

	const encodedUser = encodeURIComponent(creds.user);
	const encodedPass = encodeURIComponent(creds.password);
	const connectionUrl = `postgresql://${encodedUser}:${encodedPass}@${creds.host}:${creds.port}/${creds.dbName}?schema=public`;

	writeDatabaseEnv(creds, connectionUrl);

	const localEnv = parseEnvFile(ENV_PATH);
	const childEnv = {
		...process.env,
		...localEnv,
		DATABASE_URL: connectionUrl,
		DIRECT_URL: connectionUrl,
	};

	console.log("\nRunning Prisma Client generation...");
	execSync("npx prisma generate", { stdio: "inherit", env: childEnv });

	console.log("\nApplying Prisma migrations (migrate deploy)...");
	execSync("npx prisma migrate deploy", { stdio: "inherit", env: childEnv });

	console.log("\nSeeding initial data...");
	execSync("node prisma/seed.mjs", { stdio: "inherit", env: childEnv });

	console.log("\nDatabase initialization complete!");
}

main().catch((error) => {
	console.error("\nDatabase initialization failed:", error.message || error);
	process.exit(1);
});
