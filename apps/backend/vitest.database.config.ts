import { defineConfig } from "vitest/config";
import { config } from "dotenv";

const result = config({
    path: ".env.test",
    override: true
});

if (result.error) {
    throw result.error;
}

const testEnv = result.parsed;

if (!testEnv?.DATABASE_URL) {
    throw new Error("Missing test database URL");
}

const url = new URL(testEnv.DATABASE_URL);

if (
    testEnv.NODE_ENV !== "test" ||
    url.hostname !== "127.0.0.1" ||
    url.port !== "5433" ||
    url.pathname !== "/workforce_iq_test"
) {
    throw new Error("Unsafe test database configuration");
}

export default defineConfig({
    test: {
        environment: "node",
        include: ["tests/database/**/*.test.ts"],
        fileParallelism: false,
        testTimeout: 15000,
        hookTimeout: 15000,
        env: testEnv
    }
});