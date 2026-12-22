import type {
    Department
} from "../../src/generated/prisma/client.js";

import { prisma } from "../../src/config/database.js";
import { logger } from "../../src/config/logger.js";

export const seedHierarchy = async (
    departments: Department[]
): Promise<number> => {
    logger.info("Seeding employee reporting hierarchy");

    let totalAssignments = 0;

    for (const department of departments) {
        const assignedCount = await prisma.$transaction(
            async (tx) => {
                const managers = await tx.employee.findMany({
                    where: {
                        organizationId: department.organizationId,
                        departmentId: department.id,
                        status: "ACTIVE",

                        user: {
                            is: {
                                userRoles: {
                                    some: {
                                        role: {
                                            code: "MANAGER",
                                            isActive: true
                                        },

                                        OR: [
                                            { expiresAt: null },
                                            {
                                                expiresAt: {
                                                    gt: new Date()
                                                }
                                            }
                                        ]
                                    }
                                }
                            }
                        }
                    },

                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        managerId: true
                    }
                });

                const manager = managers[0];

                if (managers.length !== 1 || !manager) {
                    throw new Error(
                        `Expected exactly one manager for ${department.name}`
                    );
                }

                if (manager.managerId !== null) {
                    throw new Error(
                        `Unexpected existing hierarchy for ${department.name}`
                    );
                }

                const result = await tx.employee.updateMany({
                    where: {
                        organizationId: department.organizationId,
                        departmentId: department.id,

                        id: {
                            not: manager.id
                        },

                        managerId: null,
                        status: "ACTIVE"
                    },

                    data: {
                        managerId: manager.id
                    }
                });

                logger.info(
                    {
                        department: department.name,
                        organizationId: department.organizationId,
                        manager: `${manager.firstName} ${manager.lastName}`,
                        assignedEmployees: result.count
                    },
                    "Department reporting hierarchy assigned"
                );

                return result.count;
            }
        );

        totalAssignments += assignedCount;
    }

    logger.info(
        {
            totalAssignments
        },
        "Employee reporting hierarchy completed"
    );

    return totalAssignments;
};