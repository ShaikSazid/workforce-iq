import { describe, it, expect, vi } from "vitest";
import request from "supertest";

import app from "../../src/app.js";

vi.mock("../../src/config/database.js", () => ({
    prisma: {
        $queryRaw: vi.fn().mockResolvedValue([
            { installed: true }
        ])
    }
}));

describe("Health API", () => {
    it("should return a healthy application status", async () => {
        const response = await request(app)
            .get("/api/v1/health");

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.status).toBe("ok");
        expect(response.body.data.service).toBe("WorkforceIQ");
        expect(response.body.data.uptime).toEqual(
            expect.any(Number)
        );
    });

    it("should return application readiness", async () => {
        const response = await request(app)
            .get("/api/v1/ready");

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.status).toBe("ready");
    });

    it("should return a request ID", async () => {
        const response = await request(app)
            .get("/api/v1/health");

        expect(response.headers["x-request-id"]).toBeDefined();
    });

    it("should return security headers", async () => {
        const response = await request(app)
            .get("/api/v1/health");

        expect(
            response.headers["x-content-type-options"]
        ).toBe("nosniff");

        expect(
            response.headers["x-powered-by"]
        ).toBeUndefined();
    });
});