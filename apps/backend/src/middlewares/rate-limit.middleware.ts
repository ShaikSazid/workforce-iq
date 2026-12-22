import { rateLimit } from "express-rate-limit";
import { AppError } from "../errors/app.error.js";

export const apiRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_req, _res, next) => {
        next(
            new AppError(
                "Too many requests. Please try again later.",
                429
            )
        );
    }
});