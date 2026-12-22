import type { Server } from "node:http";

import { logger } from "../config/logger.js";
import { env } from "../config/env.js";

export const setupGracefulShutdown = (server: Server): void => {
    let isShuttingDown = false;
    const shutdown = (signal: NodeJS.Signals): void => {
        if (isShuttingDown) {
            return;
        }
        isShuttingDown = true;
        logger.info({ signal },"Graceful shutdown initiated");
        const timeout = setTimeout(() => {
            logger.fatal("Graceful shutdown timed out. Forcing exit");
            process.exit(1);
        }, env.SHUTDOWN_TIMEOUT_MS);
        timeout.unref();
        server.close((error) => {
            if (error) {
                logger.error(
                    { err: error },
                    "Failed to close HTTP server"
                );

                process.exitCode = 1;
                return;
            }
            clearTimeout(timeout);
            logger.info("HTTP server closed successfully");
            process.exitCode = 0;
        });
    };
    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
};