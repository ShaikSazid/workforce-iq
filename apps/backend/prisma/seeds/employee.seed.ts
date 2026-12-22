import { faker } from "@faker-js/faker";

import type {
    Organization,
    Department,
    Role
} from "../../src/generated/prisma/client.js";

import {
    EmploymentType,
    EmployeeStatus,
    UserStatus
} from "../../src/generated/prisma/client.js";

import { prisma } from "../../src/config/database.js";
import { logger } from "../../src/config/logger.js";

import {
    departmentConfig,
    organizationEmployeeCounts
} from "./employee.config.js";

interface EmployeeSeedResult {
    employees: number;
    users: number;
    userRoles: number;
}

const getRoleCode = (
    departmentCode: string,
    index: number,
    jobTitle: string
): string => {
    // First employee in each department is its manager
    if (index === 0) {
        return "MANAGER";
    }

    // Dedicated organization administrator
    if (departmentCode === "IT" && index === 1) {
        return "ADMIN";
    }

    if (departmentCode === "HR") {
        if (
            jobTitle === "Recruitment Specialist" ||
            jobTitle === "Talent Acquisition Specialist"
        ) {
            return "RECRUITER";
        }

        return "HR";
    }

    if (departmentCode === "FIN") {
        return "FINANCE";
    }

    return "EMPLOYEE";
};

export const seedEmployees = async (
    organizations: Organization[],
    departments: Department[],
    roles: Role[]
): Promise<EmployeeSeedResult> => {
    logger.info("Seeding users and employees");

    const result: EmployeeSeedResult = {
        employees: 0,
        users: 0,
        userRoles: 0
    };

    for (const organization of organizations) {
        const totalEmployees =
            organizationEmployeeCounts[organization.slug];

        if (!totalEmployees) {
            throw new Error(
                `Missing employee count for ${organization.slug}`
            );
        }

        const organizationDepartments = departments.filter(
            (department) =>
                department.organizationId === organization.id
        );

        const organizationRoles = roles.filter(
            (role) =>
                role.organizationId === organization.id
        );

        const roleMap = new Map(
            organizationRoles.map((role) => [
                role.code,
                role.id
            ])
        );

        let organizationEmployeeCount = 0;

        for (const department of organizationDepartments) {
            const config = departmentConfig[department.code];

            if (!config) {
                throw new Error(
                    `Missing department configuration: ${department.code}`
                );
            }

            const employeeCount =
                (totalEmployees * config.percentage) / 100;

            if (!Number.isInteger(employeeCount)) {
                throw new Error(
                    `Invalid distribution for ${department.code}`
                );
            }

            for (let index = 0; index < employeeCount; index++) {
                const sequence = String(index + 1).padStart(4, "0");

                const employeeCode =
                    `${department.code}-${sequence}`;

                const firstName = faker.person.firstName();
                const lastName = faker.person.lastName();

                const email =
                    `${employeeCode.toLowerCase()}@${organization.slug}.example`;

                let jobTitle = faker.helpers.arrayElement(
                    config.jobTitles
                );

                if (index === 0) {
                    jobTitle = `${department.name} Manager`;
                }

                if (department.code === "IT" && index === 1) {
                    jobTitle = "System Administrator";
                }

                if (department.code === "HR" && index === 1) {
                    jobTitle = "Recruitment Specialist";
                }

                const roleCode = getRoleCode(
                    department.code,
                    index,
                    jobTitle
                );

                const roleId = roleMap.get(roleCode);

                if (!roleId) {
                    throw new Error(
                        `Role ${roleCode} not found`
                    );
                }

                const joiningDate = faker.date.between({
                    from: "2018-01-01T00:00:00.000Z",
                    to: "2026-12-01T00:00:00.000Z"
                });

                const employmentType =
                    roleCode === "EMPLOYEE"
                        ? faker.helpers.weightedArrayElement([
                              {
                                  weight: 85,
                                  value: EmploymentType.FULL_TIME
                              },
                              {
                                  weight: 8,
                                  value: EmploymentType.CONTRACT
                              },
                              {
                                  weight: 5,
                                  value: EmploymentType.PART_TIME
                              },
                              {
                                  weight: 2,
                                  value: EmploymentType.INTERN
                              }
                          ])
                        : EmploymentType.FULL_TIME;

                await prisma.$transaction(async (tx) => {
                    // Create user account
                    const user = await tx.user.upsert({
                        where: {
                            organizationId_email: {
                                organizationId: organization.id,
                                email
                            }
                        },

                        update: {},

                        create: {
                            organizationId: organization.id,
                            email,
                            status: UserStatus.PENDING,
                            emailVerified: false
                        }
                    });

                    // Create employee profile
                    await tx.employee.upsert({
                        where: {
                            organizationId_employeeCode: {
                                organizationId: organization.id,
                                employeeCode
                            }
                        },

                        update: {},

                        create: {
                            organizationId: organization.id,
                            departmentId: department.id,
                            userId: user.id,
                            employeeCode,
                            firstName,
                            lastName,
                            jobTitle,
                            employmentType,
                            joiningDate,
                            status: EmployeeStatus.ACTIVE
                        }
                    });

                    // Assign role
                    await tx.userRole.upsert({
                        where: {
                            organizationId_userId_roleId: {
                                organizationId: organization.id,
                                userId: user.id,
                                roleId
                            }
                        },

                        update: {},

                        create: {
                            organizationId: organization.id,
                            userId: user.id,
                            roleId
                        }
                    });
                });

                result.users++;
                result.employees++;
                result.userRoles++;
                organizationEmployeeCount++;
            }

            logger.info(
                {
                    organization: organization.name,
                    department: department.name,
                    employeeCount
                },
                "Department employees seeded"
            );
        }

        if (organizationEmployeeCount !== totalEmployees) {
            throw new Error(
                `Employee count mismatch for ${organization.name}`
            );
        }

        logger.info(
            {
                organization: organization.name,
                employees: organizationEmployeeCount
            },
            "Organization employees seeded successfully"
        );
    }

    logger.info(
        { ...result },
        "Employee seeding completed successfully"
    );

    return result;
};