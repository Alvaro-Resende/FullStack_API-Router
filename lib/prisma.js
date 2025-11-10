import { PrismaClient } from "@prisma/client";

const globaaForPrisma = globalThis;

export const prisma =
    globaaForPrisma.prisma ||
    new PrismaClient({
        log: ["query", "error", "warn"],
    });

if (process.env.NODE_ENV !=="production") globaaForPrisma.prisma = prisma;    