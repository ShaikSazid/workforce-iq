import express from "express";
import type { Application } from "express";

import { httpLogger } from "./middlewares/http-logger.middleware.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { notFoundMiddleware } from "./middlewares/not-found.middleware.js";

const app: Application = express();

app.disable("x-powered-by");

app.use(httpLogger);

app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "WorkforceIQ API is running"
    });
});


app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;