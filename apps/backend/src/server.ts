import { createServer } from "node:http";
import app from "./app.js";
import { env } from "./config/env.js";

const server = createServer(app);

server.on("error", (error: NodeJS.ErrnoException) => {
    if (error.code === "EADDRINUSE") {
        console.error(`Port ${env.PORT} is already in use`);
    } else {
        console.error("Server error:", error);
    }

    process.exit(1);
});

server.listen(env.PORT, () => {
    console.log(`${env.APP_NAME} API started`);
    console.log(`Environment: ${env.NODE_ENV}`);
    console.log(`Server: http://localhost:${env.PORT}`);
});