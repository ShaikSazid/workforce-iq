import { Router } from "express";

import { HealthController } from "./health.controller.js";
import { HealthService } from "./health.service.js";

import { DatabaseHealthService } from "./database-health.service.js";

const router = Router();

const databaseHealthService = new DatabaseHealthService();

const healthService = new HealthService(databaseHealthService);

const healthController = new HealthController(
    healthService
);


router.get("/health", healthController.getLiveness);
router.get("/ready", healthController.getReadiness);

export default router;