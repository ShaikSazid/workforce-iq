import { createServer } from "node:http";

import app from "./app.js";

import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

import { connectDatabase, disconnectDatabase } from "./config/database.js";

import { setupGracefulShutdown} from "./utils/graceful-shutdown.js";

const server = createServer(app);

const startServer = async (): Promise<void> => {
    try {
        logger.info("Starting application");

        await connectDatabase();

        await new Promise<void>((resolve, reject) => {
            server.once("error", reject);

            server.listen(env.PORT, () => {
                server.off("error", reject);
                resolve();
            });
        });

        logger.info(
            {
                appName: env.APP_NAME,
                port: env.PORT,
                environment: env.NODE_ENV,
                url: `http://localhost:${env.PORT}`
            },
            "HTTP server started successfully"
        );
        setupGracefulShutdown(server);

    } catch (error) {
        logger.fatal(
            { err: error },
            "Application startup failed"
        );

        try {
            await disconnectDatabase();
        } catch (disconnectError) {
            logger.error(
                { err: disconnectError },
                "Database cleanup failed"
            );
        }

        process.exitCode = 1;
    }
};

await startServer();