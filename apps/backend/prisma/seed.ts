import { faker } from "@faker-js/faker";

import {
    connectDatabase,
    disconnectDatabase
} from "../src/config/database.js";

import { logger } from "../src/config/logger.js";
import { env } from "../src/config/env.js";

import { seedOrganizations } from "./seeds/organization.seed.js";
import { seedDepartments } from "./seeds/department.seed.js";
import { seedPermissions } from "./seeds/permission.seed.js";
import { seedRoles } from "./seeds/role.seed.js";

async function main(): Promise<void> {
    if (env.NODE_ENV !== "development") {
        throw new Error(
            "Synthetic database seeding is restricted to development"
        );
    }

    logger.info("Database seeding started");

    await connectDatabase();

    faker.seed(42);

    // Organizations
    const organizations = await seedOrganizations();

    // Departments
    const departments = await seedDepartments(organizations);

    // Permissions
    const permissions = await seedPermissions();

    // Roles and permission mappings
    const roles = await seedRoles(
        organizations,
        permissions
    );

    logger.info(
        {
            organizations: organizations.length,
            departments: departments.length,
            permissions: permissions.length,
            roles: roles.length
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