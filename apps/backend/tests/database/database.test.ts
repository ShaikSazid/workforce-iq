import { describe, it, expect, beforeAll, afterAll } from "vitest";

import { randomUUID } from "node:crypto";

import { prisma, connectDatabase, disconnectDatabase } from "../../src/config/database.js";

import { env } from "../../src/config/env.js";

const runId = randomUUID();

const organizationAId = randomUUID();
const organizationBId = randomUUID();
const departmentAId = randomUUID();

const isTestDatabase =
    env.NODE_ENV === "test" &&
    new URL(env.DATABASE_URL).pathname === "/workforce_iq_test";

if (!isTestDatabase) {
    throw new Error("Database tests require an isolated test database");
}

beforeAll(async () => {
    await connectDatabase();

    await prisma.organization.createMany({
        data: [
            {
                id: organizationAId,
                name: "Test Organization A",
                slug: `test-a-${runId}`
            },
            {
                id: organizationBId,
                name: "Test Organization B",
                slug: `test-b-${runId}`
            }
        ]
    });

    await prisma.department.create({
        data: {
            id: departmentAId,
            organizationId: organizationAId,
            name: "Engineering",
            code: "ENG"
        }
    });
});

afterAll(async () => {
    try {
        const organizationIds = [
            organizationAId,
            organizationBId
        ];

        await prisma.$transaction([
            prisma.employee.deleteMany({
                where: {
                    organizationId: {
                        in: organizationIds
                    }
                }
            }),

            prisma.department.deleteMany({
                where: {
                    organizationId: {
                        in: organizationIds
                    }
                }
            }),

            prisma.organization.deleteMany({
                where: {
                    id: {
                        in: organizationIds
                    }
                }
            })
        ]);
    } finally {
        await disconnectDatabase();
    }
});

describe("Database Integration Tests", () => {
    it("should connect to the test database", async () => {
        const result = await prisma.$queryRaw<
            { database: string }[]
        >`
            SELECT current_database() AS database
        `;

        expect(result[0]?.database).toBe("workforce_iq_test");
    });

    it("should have pgvector installed", async () => {
        const result = await prisma.$queryRaw<
            { installed: boolean }[]
        >`
            SELECT EXISTS (
                SELECT 1
                FROM pg_extension
                WHERE extname = 'vector'
            ) AS installed
        `;

        expect(result[0]?.installed).toBe(true);
    });

    it("should retrieve an organization", async () => {
        const organization = await prisma.organization.findUnique({
            where: {
                id: organizationAId
            }
        });

        expect(organization).not.toBeNull();
        expect(organization?.status).toBe("ACTIVE");
    });

    it("should prevent duplicate organization slugs", async () => {
        await expect(
            prisma.organization.create({
                data: {
                    name: "Duplicate Organization",
                    slug: `test-a-${runId}`
                }
            })
        ).rejects.toMatchObject({
            code: "P2002"
        });
    });

    it("should prevent duplicate department codes", async () => {
        await expect(
            prisma.department.create({
                data: {
                    organizationId: organizationAId,
                    name: "Another Engineering Department",
                    code: "ENG"
                }
            })
        ).rejects.toMatchObject({
            code: "P2002"
        });
    });

    it("should allow identical department codes across organizations", async () => {
        const department = await prisma.department.create({
            data: {
                organizationId: organizationBId,
                name: "Engineering",
                code: "ENG"
            }
        });

        expect(department.organizationId).toBe(organizationBId);
    });

    it("should reject cross-organization employee assignments", async () => {
        await expect(
            prisma.employee.create({
                data: {
                    organizationId: organizationBId,
                    departmentId: departmentAId,
                    employeeCode: "TEST-001",
                    firstName: "Test",
                    lastName: "Employee",
                    jobTitle: "Software Engineer",
                    employmentType: "FULL_TIME",
                    joiningDate: new Date("2025-01-01")
                }
            })
        ).rejects.toMatchObject({
            code: "P2003"
        });
    });

    it("should roll back a failed transaction", async () => {
        const departmentId = randomUUID();

        await expect(
            prisma.$transaction(async (tx) => {
                await tx.department.create({
                    data: {
                        id: departmentId,
                        organizationId: organizationAId,
                        name: "Rollback Department",
                        code: "ROLLBACK"
                    }
                });

                throw new Error("Simulated transaction failure");
            })
        ).rejects.toThrow("Simulated transaction failure");

        const department = await prisma.department.findUnique({
            where: {
                id: departmentId
            }
        });

        expect(department).toBeNull();
    });
});