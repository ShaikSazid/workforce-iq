import type { Request, Response } from "express";

import { HealthService } from "./health.service.js";
import { sendSuccess } from "../../utils/api-response.js";

export class HealthController {
    constructor(private readonly healthService: HealthService) {}

    getLiveness = (_req: Request, res: Response): void => {
        const data = this.healthService.getLiveness();

        sendSuccess(
            res,
            200,
            "Service is healthy",
            data
        );
    };

    getReadiness = async (req: Request, res: Response): Promise<void> => {
        const data = await this.healthService.getReadiness();
        res.setHeader("Cache-Control", "no-store");
        if (data.status === "not_ready") {
            res.status(503).json({
                success: false,
                status: "error",
                message: "Service is not ready",
                requestId: req.id,
                data
            });

            return;
        }

        sendSuccess(
            res,
            200,
            "Service is ready",
            data
        );
    };
}