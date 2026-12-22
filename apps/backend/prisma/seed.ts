import { faker } from "@faker-js/faker";

import {
    connectDatabase,
    disconnectDatabase
} from "../src/config/database.js";

import { logger } from "../src/config/logger.js";
import { env } from "../src/config/env.js";

import { seedOrganizations } from "./seeds/organization.seed.js";
import { seedDepartments } from "./seeds/department.seed.js";

async function main(): Promise<void> {
    if (env.NODE_ENV !== "development") {
        throw new Error(
            "Synthetic database seeding is restricted to development"
        );
    }

    logger.info("Database seeding started");

    await connectDatabase();

    faker.seed(42);

    // Seed organizations
    const organizations = await seedOrganizations();

    // Seed departments
    const departments = await seedDepartments(organizations);

    logger.info(
        {
            organizations: organizations.length,
            departments: departments.length
        },
        "Database seeding completed successfully"
    );
}

try {
    await main();
} catch (error) {
    logger.error(
        { err: error },
        "Database seeding failed"
    );

    process.exitCode = 1;
} finally {
    await disconnectDatabase();
}