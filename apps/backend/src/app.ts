import express from "express";
import type { Application } from "express";

import { AppError } from "./errors/app.error.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { notFoundMiddleware } from "./middlewares/not-found.middleware.js";
import { env } from "./config/env.js";

const app: Application = express();

app.disable("x-powered-by");

app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "WorkforceIQ API is running"
    });
});

if (env.NODE_ENV === "development") {
    app.get("/test-error", () => {
        throw new AppError("Employee not found", 404);
    });

    app.get("/test-server-error", () => {
        throw new Error("Unexpected database failure");
    });
}


app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;