import express from "express";
import type { Application } from "express";

import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import compression from "compression";

import { corsOptions } from "./config/cors.js";

import { httpLogger } from "./middlewares/http-logger.middleware.js";
import { apiRateLimiter } from "./middlewares/rate-limit.middleware.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { notFoundMiddleware } from "./middlewares/not-found.middleware.js";

const app: Application = express();

app.disable("x-powered-by");

app.use(httpLogger);

app.use(helmet());

app.use(cors(corsOptions));

app.use(apiRateLimiter);

app.use(compression());

app.use(express.json({ limit: "1mb" }));

app.use(
    express.urlencoded({
        extended: true,
        limit: "1mb"
    })
);

app.use(cookieParser());

app.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "WorkforceIQ API is running"
    });
});


app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;