import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors/app.error.js";
import { env } from "../config/env.js";

export const errorMiddleware: ErrorRequestHandler = (error: unknown, req, res, next) => {
    if (res.headersSent) {
        next(error);
        return;
    }
    const isDevelopment = env.NODE_ENV === "development";
    let statusCode = 500;
    let status: "fail" | "error" = "error";
    let message = "Internal server error";

    if (error instanceof AppError && error.isOperational) {
        statusCode = error.statusCode;
        status = error.status;
        message = error.message;
    } else if (
        error instanceof SyntaxError &&
        "type" in error &&
        error.type === "entity.parse.failed"
    ) {
        statusCode = 400;
        status = "fail";
        message = "Invalid JSON request body";
    } else if (
        error instanceof Error &&
        "type" in error &&
        error.type === "entity.too.large"
    ) {
        statusCode = 413;
        status = "fail";
        message = "Request body too large";
    }

    if (statusCode >= 500) {
        req.log.error(
            {
                err: error,
                statusCode
            },
            "Unhandled application error"
        );
    }

    res.status(statusCode).json({
        success: false,
        status,
        message,
        requestId: req.id,
        ...(isDevelopment && error instanceof Error && {
            stack: error.stack
        })
    });
};