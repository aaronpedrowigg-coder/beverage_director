import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

// P1003: database file absent. P2021/P2022: schema never pushed.
const UNINITIALIZED_CODES = new Set(["P1003", "P2021", "P2022"]);

export function isDatabaseUninitialized(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && UNINITIALIZED_CODES.has(code);
}
