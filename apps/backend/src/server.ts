import { createServer } from "node:http";

import app from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

import { setupGracefulShutdown } from "./utils/graceful-shutdown.js";

const server = createServer(app);

server.on("error", (error: NodeJS.ErrnoException) => {
    if (error.code === "EADDRINUSE") {
        logger.fatal(
            { port: env.PORT },
            "Port is already in use"
        );
    } else {
        logger.fatal(
            { err: error },
            "HTTP server failed"
        );
    }

    process.exitCode = 1;
});

server.listen(env.PORT, () => {
    logger.info(
        {
            appName: env.APP_NAME,
            port: env.PORT,
            environment: env.NODE_ENV,
            url: `http://localhost:${env.PORT}`
        },
        "HTTP server started successfully"
    );
});

setupGracefulShutdown(server);