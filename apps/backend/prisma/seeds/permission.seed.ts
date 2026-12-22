import type { Permission } from "../../src/generated/prisma/client.js";

import { prisma } from "../../src/config/database.js";
import { logger } from "../../src/config/logger.js";

export const permissions = [
    // Employee management
    {
        name: "Create Employee",
        code: "employee.create",
        resource: "employee",
        action: "create"
    },
    {
        name: "View Own Profile",
        code: "employee.read.self",
        resource: "employee",
        action: "read"
    },
    {
        name: "View Team Employees",
        code: "employee.read.team",
        resource: "employee",
        action: "read"
    },
    {
        name: "View All Employees",
        code: "employee.read.all",
        resource: "employee",
        action: "read"
    },
    {
        name: "Update Employee",
        code: "employee.update",
        resource: "employee",
        action: "update"
    },
    {
        name: "Deactivate Employee",
        code: "employee.deactivate",
        resource: "employee",
        action: "deactivate"
    },

    // Department management
    {
        name: "Create Department",
        code: "department.create",
        resource: "department",
        action: "create"
    },
    {
        name: "View Departments",
        code: "department.read",
        resource: "department",
        action: "read"
    },
    {
        name: "Update Department",
        code: "department.update",
        resource: "department",
        action: "update"
    },

    // Leave management
    {
        name: "Apply Leave",
        code: "leave.create",
        resource: "leave",
        action: "create"
    },
    {
        name: "View Own Leave",
        code: "leave.read.self",
        resource: "leave",
        action: "read"
    },
    {
        name: "View Team Leave",
        code: "leave.read.team",
        resource: "leave",
        action: "read"
    },
    {
        name: "Approve Team Leave",
        code: "leave.approve.team",
        resource: "leave",
        action: "approve"
    },
    {
        name: "Reject Team Leave",
        code: "leave.reject.team",
        resource: "leave",
        action: "reject"
    },
    {
        name: "Cancel Own Leave",
        code: "leave.cancel.self",
        resource: "leave",
        action: "cancel"
    },

    // Project management
    {
        name: "Create Project",
        code: "project.create",
        resource: "project",
        action: "create"
    },
    {
        name: "View Projects",
        code: "project.read",
        resource: "project",
        action: "read"
    },
    {
        name: "Update Project",
        code: "project.update",
        resource: "project",
        action: "update"
    },
    {
        name: "Allocate Employees",
        code: "project.allocate",
        resource: "project",
        action: "allocate"
    },

    // Recruitment
    {
        name: "Create Job Posting",
        code: "job.create",
        resource: "job",
        action: "create"
    },
    {
        name: "View Candidates",
        code: "candidate.read",
        resource: "candidate",
        action: "read"
    },
    {
        name: "Review Candidates",
        code: "candidate.review",
        resource: "candidate",
        action: "review"
    },

    // Compensation
    {
        name: "View Own Compensation",
        code: "compensation.read.self",
        resource: "compensation",
        action: "read"
    },
    {
        name: "View All Compensation",
        code: "compensation.read.all",
        resource: "compensation",
        action: "read"
    },
    {
        name: "Manage Compensation",
        code: "compensation.manage",
        resource: "compensation",
        action: "manage"
    },

    // AI capabilities
    {
        name: "Access AI Assistant",
        code: "ai.chat",
        resource: "ai",
        action: "chat"
    },
    {
        name: "Execute AI Workflows",
        code: "ai.workflow.execute",
        resource: "ai",
        action: "execute"
    },
    {
        name: "View AI Analytics",
        code: "ai.analytics.read",
        resource: "ai",
        action: "read"
    },

    // Knowledge management
    {
        name: "Search Knowledge Base",
        code: "knowledge.search",
        resource: "knowledge",
        action: "search"
    },
    {
        name: "Upload Documents",
        code: "knowledge.upload",
        resource: "knowledge",
        action: "upload"
    },
    {
        name: "Manage Documents",
        code: "knowledge.manage",
        resource: "knowledge",
        action: "manage"
    },

    // Administration
    {
        name: "Manage Users",
        code: "user.manage",
        resource: "user",
        action: "manage"
    },
    {
        name: "Manage Roles",
        code: "role.manage",
        resource: "role",
        action: "manage"
    },
    {
        name: "View Audit Logs",
        code: "audit.read",
        resource: "audit",
        action: "read"
    },

    // Workforce intelligence
    {
        name: "View Workforce Analytics",
        code: "workforce.analytics.read",
        resource: "workforce",
        action: "read"
    },
    {
        name: "Search Employee Skills",
        code: "skill.search",
        resource: "skill",
        action: "search"
    }
] as const;

export type PermissionCode = typeof permissions[number]["code"];

export const seedPermissions = async (): Promise<Permission[]> => {
    logger.info("Seeding permissions");

    const seededPermissions: Permission[] = [];

    for (const permission of permissions) {
        const result = await prisma.permission.upsert({
            where: {
                code: permission.code
            },

            update: {
                name: permission.name,
                resource: permission.resource,
                action: permission.action
            },

            create: {
                ...permission
            }
        });

        seededPermissions.push(result);
    }

    logger.info(
        { count: seededPermissions.length },
        "Permissions seeded successfully"
    );

    return seededPermissions;
};