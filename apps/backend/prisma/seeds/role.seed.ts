import type {
    Organization,
    Permission,
    Role
} from "../../src/generated/prisma/client.js";

import type { PermissionCode } from "./permission.seed.js";

import { prisma } from "../../src/config/database.js";
import { logger } from "../../src/config/logger.js";

interface RoleDefinition {
    name: string;
    code: string;
    description: string;
    permissions: readonly PermissionCode[];
}

const employeePermissions = [
    "employee.read.self",
    "department.read",
    "leave.create",
    "leave.read.self",
    "leave.cancel.self",
    "project.read",
    "compensation.read.self",
    "ai.chat",
    "ai.workflow.execute",
    "knowledge.search"
] as const satisfies readonly PermissionCode[];

const roles = [
    {
        name: "Administrator",
        code: "ADMIN",
        description: "Organization and system administration",
        permissions: [
            ...employeePermissions,
            "user.manage",
            "role.manage",
            "audit.read",
            "department.create",
            "department.update",
            "employee.create",
            "employee.read.all",
            "knowledge.upload",
            "knowledge.manage",
            "ai.analytics.read"
        ]
    },
    {
        name: "Human Resources",
        code: "HR",
        description: "Employee lifecycle and workforce management",
        permissions: [
            ...employeePermissions,
            "employee.create",
            "employee.read.all",
            "employee.update",
            "employee.deactivate",
            "department.create",
            "department.update",
            "knowledge.upload",
            "workforce.analytics.read",
            "skill.search"
        ]
    },
    {
        name: "Manager",
        code: "MANAGER",
        description: "Team management and project allocation",
        permissions: [
            ...employeePermissions,
            "employee.read.team",
            "leave.read.team",
            "leave.approve.team",
            "leave.reject.team",
            "project.create",
            "project.update",
            "project.allocate",
            "skill.search"
        ]
    },
    {
        name: "Employee",
        code: "EMPLOYEE",
        description: "Employee self-service operations",
        permissions: [
            ...employeePermissions
        ]
    },
    {
        name: "Recruiter",
        code: "RECRUITER",
        description: "Recruitment and candidate management",
        permissions: [
            ...employeePermissions,
            "job.create",
            "candidate.read",
            "candidate.review",
            "skill.search"
        ]
    },
    {
        name: "Finance",
        code: "FINANCE",
        description: "Financial and compensation management",
        permissions: [
            ...employeePermissions,
            "compensation.read.all",
            "compensation.manage"
        ]
    }
] as const satisfies readonly RoleDefinition[];

export const seedRoles = async (
    organizations: Organization[],
    permissions: Permission[]
): Promise<Role[]> => {
    logger.info("Seeding roles and permissions");

    const seededRoles: Role[] = [];

    const permissionMap = new Map(
        permissions.map((permission) => [
            permission.code,
            permission.id
        ])
    );

    for (const organization of organizations) {
        for (const role of roles) {
            const result = await prisma.$transaction(
                async (tx) => {
                    const createdRole = await tx.role.upsert({
                        where: {
                            organizationId_code: {
                                organizationId: organization.id,
                                code: role.code
                            }
                        },

                        update: {
                            name: role.name,
                            description: role.description,
                            isSystem: true
                        },

                        create: {
                            organizationId: organization.id,
                            name: role.name,
                            code: role.code,
                            description: role.description,
                            isSystem: true
                        }
                    });

                    const mappings = role.permissions.map((code) => {
                        const permissionId = permissionMap.get(code);

                        if (!permissionId) {
                            throw new Error(
                                `Permission not found: ${code}`
                            );
                        }

                        return {
                            organizationId: organization.id,
                            roleId: createdRole.id,
                            permissionId
                        };
                    });

                    await tx.rolePermission.createMany({
                        data: mappings,
                        skipDuplicates: true
                    });

                    return createdRole;
                }
            );

            seededRoles.push(result);
        }

        logger.info(
            {
                organization: organization.name,
                roleCount: roles.length
            },
            "Organization roles seeded successfully"
        );
    }

    logger.info(
        { count: seededRoles.length },
        "Role seeding completed"
    );

    return seededRoles;
};