import { Pool } from "pg";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";

export function authDatabase(local = false) {
  if (local) {
    mkdirSync(".local", { recursive: true });
    return new DatabaseSync(".local/kokkhopoth.db");
  }
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  return new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 3,
    idleTimeoutMillis: 10000,
    allowExitOnIdle: true,
  });
}

/** @param {Pool | DatabaseSync} database
 * @returns {import("better-auth").BetterAuthOptions} */
export function authOptions(database) {
  return {
    database,
    appName: "কক্ষপথ",
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 16,
    },
    session: { expiresIn: 8 * 60 * 60, disableSessionRefresh: true },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: { "/sign-in/email": { window: 60, max: 8 } },
    },
    advanced: { cookiePrefix: "kokkhopoth" },
  };
}
