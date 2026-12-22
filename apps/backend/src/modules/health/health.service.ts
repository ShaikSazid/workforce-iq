import { env } from "../../config/env.js";

import { DatabaseHealthService } from "./database-health.service.js";

export class HealthService {
    constructor(
        private readonly databaseHealthService: DatabaseHealthService
    ) {}

    getLiveness() {
        return {
            status: "ok",
            service: env.APP_NAME,
            uptime: Math.floor(process.uptime()),
            timestamp: new Date().toISOString()
        };
    }

    async getReadiness() {
        const database = await this.databaseHealthService.check();
        const isReady =
            database.status === "up" &&
            database.pgvector === "available";

        return {
            status: isReady ? "ready" : "not_ready",
            service: env.APP_NAME,
            checks: {
                database: {
                    status: database.status,
                    responseTimeMs: database.responseTimeMs
                },

                pgvector: {
                    status: database.pgvector
                }
            },

            timestamp: new Date().toISOString()
        };
    }
}