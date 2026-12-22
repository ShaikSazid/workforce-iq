import { execFileSync } from "node:child_process";
import { config } from "dotenv";

const result = config({
    path: ".env.test",
    override: true
});

if (result.error) {
    throw result.error;
}

const databaseUrl = result.parsed?.DATABASE_URL;

if (!databaseUrl) {
    throw new Error("Test DATABASE_URL is missing");
}

const url = new URL(databaseUrl);

if (
    result.parsed?.NODE_ENV !== "test" ||
    url.hostname !== "127.0.0.1" ||
    url.port !== "5433" ||
    url.pathname !== "/workforce_iq_test"
) {
    throw new Error("Invalid test database configuration");
}

execFileSync(
    "pnpm",
    ["exec", "prisma", "migrate", "deploy"],
    {
        stdio: "inherit",
        env: process.env
    }
);