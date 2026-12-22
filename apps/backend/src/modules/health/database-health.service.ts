import { performance } from "node:perf_hooks";

import { prisma } from "../../config/database.js";
import { logger } from "../../config/logger.js";

interface DatabaseHealthResult {
    status: "up" | "down";
    pgvector: "available" | "unavailable" | "unknown";
    responseTimeMs: number;
}

interface ExtensionResult {
    installed: boolean;
}

export class DatabaseHealthService {
    async check(): Promise<DatabaseHealthResult> {
        const startTime = performance.now();
        try {
            const result = await prisma.$queryRaw<ExtensionResult[]>`
                SELECT EXISTS (
                    SELECT 1
                    FROM pg_extension
                    WHERE extname = 'vector'
                ) AS installed
            `;
            const responseTimeMs = Math.round(
                performance.now() - startTime
            );
            return {
                status: "up",
                pgvector: result[0]?.installed
                    ? "available"
                    : "unavailable",
                responseTimeMs
            };

        } catch (error) {
            logger.error(
                { err: error },
                "Database health check failed"
            );

            return {
                status: "down",
                pgvector: "unknown",
                responseTimeMs: Math.round(
                    performance.now() - startTime
                )
            };
        }
    }
}