import path from "node:path";
import { defineConfig } from "prisma/config";
import "dotenv/config"; // biar bisa baca file .env

export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  datasource: {
    // Ambil connection string dari .env
    url: process.env.DATABASE_URL,
  },
});