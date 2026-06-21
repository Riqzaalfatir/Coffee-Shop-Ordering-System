import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

// globalThis dipake biar di mode development,
// Prisma Client ga dibikin berkali-kali tiap hot-reload
const globalForPrisma = globalThis;

function createPrismaClient() {
  // Adapter ini yang nyambungin Prisma ke PostgreSQL
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  });
  return new PrismaClient({ adapter });
}

// Kalau udah ada instance di global, pake itu. Kalau belum, bikin baru
export const prisma =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}