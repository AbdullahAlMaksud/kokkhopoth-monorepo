import { neon } from "@neondatabase/serverless";
import { schema } from "../src/lib/schema.mjs";
try {
  process.loadEnvFile(".env.local");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
if (!process.env.DATABASE_URL)
  throw new Error("Set DATABASE_URL before initializing Neon Postgres");
const sql = neon(process.env.DATABASE_URL);
await sql.transaction(schema.map((statement) => sql.query(statement)));
console.log("PostgreSQL schema ready");
