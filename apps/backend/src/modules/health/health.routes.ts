import { Router } from "express";

import { HealthController } from "./health.controller.js";
import { HealthService } from "./health.service.js";

const router = Router();

const healthService = new HealthService();

const healthController = new HealthController(
    healthService
);

router.get("/health", healthController.getLiveness);

router.get("/ready", healthController.getReadiness);

export default router;