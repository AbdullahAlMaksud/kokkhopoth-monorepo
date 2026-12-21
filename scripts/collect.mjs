import { database, isLoopback } from "../src/lib/postgres.mjs";
import { refreshFeed } from "../src/lib/collect.mjs";

try {
  process.loadEnvFile(".env.local");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

if (
  process.argv.includes("--local") &&
  !isLoopback(new URL(process.env.DATABASE_URL).hostname)
)
  throw new Error("Expected a local database");
const db = database();
try {
  const result = await refreshFeed(
    async (text, values) => (await db.query(text, values)).rows,
  );
  console.log(result);
  if (result.failed.length) process.exitCode = 1;
} finally {
  await db.end();
}
