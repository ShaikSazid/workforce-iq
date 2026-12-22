import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        include: [
            "tests/unit/**/*.test.ts",
            "tests/integration/**/*.test.ts"
        ],
        clearMocks: true,
        restoreMocks: true,

        env: {
            NODE_ENV: "test",
            APP_NAME: "WorkforceIQ",
            CLIENT_URL: "http://localhost:5173",
            LOG_LEVEL: "fatal",
            DATABASE_URL: "postgresql://test_user:test_password@127.0.0.1:5433/workforce_iq_test?schema=public"
        }
    }
});