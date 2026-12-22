import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        include: ["tests/**/*.test.ts"],
        clearMocks: true,
        restoreMocks: true,

        env: {
            NODE_ENV: "test",
            APP_NAME: "WorkforceIQ",
            CLIENT_URL: "http://localhost:5173",
            LOG_LEVEL: "fatal"
        }
    }
});