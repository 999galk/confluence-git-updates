// lib/db/db.ts
import { PrismaClient } from "@prisma/client";
import { debugDatabaseUrl } from "./dbDebug";

// console.log("process.env.ENV_FILE_NAME:", process.env.ENV_FILE_NAME);

// Print diagnostics (redacted) BEFORE Prisma initializes
debugDatabaseUrl("DATABASE_URL");

export const db = new PrismaClient();

// Optional: test connection on startup (don’t do this if you dislike startup side effects)
(async () => {
  try {
    await db.$connect();
    // console.log("[DB TEST] Connected OK");

    // Minimal query that works even if you don't know table names:
    // For MySQL/Postgres you can run a raw "SELECT 1".
    const result = await db.$queryRawUnsafe("SELECT 1 as ok");
    // console.log("[DB TEST] SELECT 1 result:", result);
  } catch (err: any) {
    console.error("[DB TEST] Connection/query failed:", err?.message || err);
  }
})();
