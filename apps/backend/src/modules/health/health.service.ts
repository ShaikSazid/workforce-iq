import { env } from "../../config/env.js";

export class HealthService {
    getLiveness() {
        return {
            status: "ok",
            service: env.APP_NAME,
            uptime: Math.floor(process.uptime()),
            timestamp: new Date().toISOString()
        };
    }

    async getReadiness() {
        return {
            status: "ready",
            service: env.APP_NAME,
            timestamp: new Date().toISOString()
        };
    }
}