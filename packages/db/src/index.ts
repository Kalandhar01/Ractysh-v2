import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { config as loadDotenv } from "dotenv";

export * from "@prisma/client";

const envCandidates = [
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "../api/.env"),
  path.resolve(process.cwd(), "../../apps/api/.env"),
  path.resolve(process.cwd(), "apps/api/.env")
];

if (!process.env.DATABASE_URL) {
  for (const envPath of envCandidates) {
    loadDotenv({ path: envPath, override: false });
    if (process.env.DATABASE_URL) break;
  }
}

const globalForPrisma = globalThis as unknown as {
  ractyshPrisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.ractyshPrisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
  });

export function getPrismaClient(): PrismaClient {
  return prisma;
}

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.ractyshPrisma = prisma;
}
