import { describe, it, expect } from "vitest";
import request from "supertest";

import app from "../../src/app.js";

describe("Global Error Handling", () => {
    it("should return 404 for undefined routes", async () => {
        const response = await request(app)
            .get("/api/v1/unknown");

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.status).toBe("fail");
        expect(response.body.requestId).toBeDefined();
    });

    it("should return 404 for unsupported API versions", async () => {
        const response = await request(app)
            .get("/api/v2/health");

        expect(response.status).toBe(404);
    });

    it("should return 400 for malformed JSON", async () => {
        const response = await request(app)
            .post("/api/v1/test")
            .set("Content-Type", "application/json")
            .send('{"name":');

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it("should hide stack traces outside development", async () => {
        const response = await request(app)
            .get("/api/v1/unknown");

        expect(response.body.stack).toBeUndefined();
    });
});