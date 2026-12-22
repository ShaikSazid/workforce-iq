import type { Server } from "node:http";

import { logger } from "../config/logger.js";
import { env } from "../config/env.js";
import { disconnectDatabase } from "../config/database.js";

export const setupGracefulShutdown = (
    server: Server
): void => {
    let isShuttingDown = false;
    const shutdown = (signal: NodeJS.Signals): void => {
        if (isShuttingDown) {
            return;
        }
        isShuttingDown = true;
        logger.info(
            { signal },
            "Graceful shutdown initiated"
        );

        const timeout = setTimeout(() => {
            logger.fatal(
                "Graceful shutdown timed out. Forcing exit"
            );
            process.exit(1);
        }, env.SHUTDOWN_TIMEOUT_MS);

        timeout.unref();
        server.close(async (error) => {
            try {
                if (error) {
                    logger.error(
                        { err: error },
                        "HTTP server shutdown failed"
                    );

                    process.exitCode = 1;
                } else {
                    logger.info(
                        "HTTP server closed successfully"
                    );
                }
                await disconnectDatabase();
                logger.info("Shutdown cleanup completed");
            } catch (error) {
                logger.error(
                    { err: error },
                    "Database shutdown failed"
                );

                process.exitCode = 1;
            } finally {
                clearTimeout(timeout);
            }
        });
    };
    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
};