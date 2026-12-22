import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [, , envFileName, ...commandParts] = process.argv;

if (!envFileName || commandParts.length === 0) {
	console.error("Usage: node scripts/with-env.mjs <env-file> <command...>");
	process.exit(1);
}

const envPath = path.resolve(process.cwd(), envFileName);
if (!fs.existsSync(envPath)) {
	console.error(
		`Missing ${envFileName}. Copy ${envFileName}.example to ${envFileName} and fill in your credentials.`
	);
	process.exit(1);
}

function parseEnvFile(filePath) {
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

const loadedEnv = parseEnvFile(envPath);
const child = spawn(commandParts.join(" "), {
	stdio: "inherit",
	shell: true,
	env: {
		...process.env,
		...loadedEnv,
	},
});

child.on("exit", (code) => {
	process.exit(code ?? 0);
});
