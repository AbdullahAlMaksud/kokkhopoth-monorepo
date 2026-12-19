import { neon } from "@neondatabase/serverless";
import { refreshFeed } from "../src/lib/collect.mjs";

try {
  process.loadEnvFile(".env.local");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

async function run() {
  if (process.argv.includes("--local")) {
    const { DatabaseSync } = await import("node:sqlite");
    const { mkdirSync } = await import("node:fs");
    const { schema } = await import("../src/lib/schema.mjs");
    mkdirSync(".local", { recursive: true });
    const db = new DatabaseSync(".local/kokkhopoth.db");
    try {
      for (const ddl of schema) db.exec(ddl);
      return await refreshFeed(async (sql, args) =>
        db.prepare(sql.replace(/\$\d+/g, "?")).all(...args),
      );
    } finally {
      db.close();
    }
  }
  if (!process.env.DATABASE_URL)
    throw new Error(
      "Set DATABASE_URL or run npm run collect -- --local for the local inbox.",
    );
  const sql = neon(process.env.DATABASE_URL);
  return refreshFeed((text, values) => sql.query(text, values));
}
const result = await run();
console.log(result);
if (result.failed.length) process.exitCode = 1;
