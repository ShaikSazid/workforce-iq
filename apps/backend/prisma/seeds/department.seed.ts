import type {
    Organization,
    Department
} from "../../src/generated/prisma/client.js";

import { prisma } from "../../src/config/database.js";
import { logger } from "../../src/config/logger.js";

const departments = [
    {
        name: "Engineering",
        code: "ENG",
        description: "Software development and product engineering"
    },
    {
        name: "Artificial Intelligence",
        code: "AI",
        description: "AI agents, generative AI and machine learning"
    },
    {
        name: "Data Science",
        code: "DS",
        description: "Data analytics and predictive modelling"
    },
    {
        name: "Human Resources",
        code: "HR",
        description: "Employee relations and workforce management"
    },
    {
        name: "Finance",
        code: "FIN",
        description: "Financial planning, payroll and budgeting"
    },
    {
        name: "Marketing",
        code: "MKT",
        description: "Brand management and digital marketing"
    },
    {
        name: "Sales",
        code: "SALES",
        description: "Business development and customer acquisition"
    },
    {
        name: "Operations",
        code: "OPS",
        description: "Business operations and process management"
    },
    {
        name: "Information Technology",
        code: "IT",
        description: "IT infrastructure and technical support"
    },
    {
        name: "Quality Assurance",
        code: "QA",
        description: "Software testing and quality management"
    }
] as const;

export const seedDepartments = async (
    organizations: Organization[]
): Promise<Department[]> => {
    logger.info("Seeding departments");

    const seededDepartments: Department[] = [];

    for (const organization of organizations) {
        for (const department of departments) {
            const result = await prisma.department.upsert({
                where: {
                    organizationId_code: {
                        organizationId: organization.id,
                        code: department.code
                    }
                },

                update: {
                    name: department.name,
                    description: department.description
                },

                create: {
                    organizationId: organization.id,
                    name: department.name,
                    code: department.code,
                    description: department.description
                }
            });

            seededDepartments.push(result);
        }

        logger.info(
            {
                organization: organization.name,
                departmentCount: departments.length
            },
            "Organization departments seeded successfully"
        );
    }

    logger.info(
        { count: seededDepartments.length },
        "Department seeding completed"
    );

    return seededDepartments;
};