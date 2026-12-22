import type { Organization } from "../../src/generated/prisma/client.js";

import { prisma } from "../../src/config/database.js";
import { logger } from "../../src/config/logger.js";

const organizations = [
    {
        name: "Nexora Technologies",
        slug: "nexora-technologies"
    },
    {
        name: "Vertex Global Solutions",
        slug: "vertex-global-solutions"
    }
] as const;

export const seedOrganizations = async (): Promise<Organization[]> => {
    logger.info("Seeding organizations");

    const seededOrganizations: Organization[] = [];

    for (const organization of organizations) {
        const result = await prisma.organization.upsert({
            where: {
                slug: organization.slug
            },

            update: {
                name: organization.name
            },

            create: {
                name: organization.name,
                slug: organization.slug
            }
        });

        seededOrganizations.push(result);

        logger.info(
            {
                organizationId: result.id,
                organizationName: result.name
            },
            "Organization seeded successfully"
        );
    }

    logger.info(
        { count: seededOrganizations.length },
        "Organization seeding completed"
    );

    return seededOrganizations;
};