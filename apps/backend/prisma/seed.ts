import { faker } from "@faker-js/faker";
import { seedHierarchy } from "./seeds/hierarchy.seed.js";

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
import { seedEmployees } from "./seeds/employee.seed.js";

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

    // Roles
    const roles = await seedRoles(
        organizations,
        permissions
    );

    // Employees
    const employeeResult = await seedEmployees(
        organizations,
        departments,
        roles
    );
    // Reporting hierarchy
    const hierarchyAssignments = await seedHierarchy(
        departments
    );

    logger.info(
        {
            organizations: organizations.length,
            departments: departments.length,
            permissions: permissions.length,
            roles: roles.length,
            employees: employeeResult.employees,
            users: employeeResult.users,
            userRoles: employeeResult.userRoles,
            hierarchyAssignments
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