import { Pool } from "pg";

/** @type {Pool | undefined} */
let pool;
export function database() {
  if (pool) return pool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("PostgreSQL DATABASE_URL is required");
  const url = new URL(connectionString);
  if (!["postgresql:", "postgres:"].includes(url.protocol))
    throw new Error("Expected a PostgreSQL connection string");
  if (
    !isLoopback(url.hostname) &&
    !["require", "verify-ca", "verify-full"].includes(
      url.searchParams.get("sslmode") || "",
    )
  )
    throw new Error("Remote PostgreSQL must use TLS (sslmode=verify-full)");
  if (!isLoopback(url.hostname)) url.searchParams.set("sslmode", "verify-full");
  pool = new Pool({
    connectionString: url.toString(),
    max: 5,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 10000,
    allowExitOnIdle: true,
  });
  pool.on("error", (error) =>
    console.error("PostgreSQL idle connection error", error.name),
  );
  return pool;
}

/** @param {string} host */
export function isLoopback(host) {
  return ["127.0.0.1", "localhost", "[::1]"].includes(host);
}
