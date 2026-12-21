import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { database, isLoopback } from "../src/lib/postgres.mjs";
import { authOptions } from "../src/lib/auth-options.mjs";

import { z } from "zod";
try {
  process.loadEnvFile(".env.local");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const origin = new URL(process.env.BETTER_AUTH_URL || "");
const local = isLoopback(new URL(process.env.DATABASE_URL || "").hostname);
if (!local && (origin.protocol !== "https:" || isLoopback(origin.hostname)))
  throw new Error("Remote editor setup needs the deployment HTTPS origin");
if (process.argv.includes("--local") && !local)
  throw new Error("Expected a local database");
const email = z.email().parse(process.env.ADMIN_EMAIL?.trim().toLowerCase());
const password = process.env.ADMIN_PASSWORD;
if (!password || password.length < 16 || password.length > 128)
  throw new Error("Setup needs ADMIN_PASSWORD of 16–128 characters");
if ((process.env.BETTER_AUTH_SECRET || "").length < 32)
  throw new Error(
    "Set an independent BETTER_AUTH_SECRET of at least 32 characters",
  );
const db = database();
try {
  const options = authOptions(db);
  const migrations = await getMigrations(options);
  await migrations.runMigrations();
  // Only this trusted command permits provisioning. The web server never enables registration.
  const auth = betterAuth({
    ...options,
    emailAndPassword: {
      ...options.emailAndPassword,
      enabled: true,
      disableSignUp: false,
      autoSignIn: false,
    },
  });
  const ctx = await auth.$context;
  if (await ctx.internalAdapter.findUserByEmail(email)) {
    console.log("Editor already exists. Password unchanged.");
  } else {
    await auth.api.signUpEmail({
      body: { email, password, name: "কক্ষপথ সম্পাদক" },
    });
    console.log("Editor created.");
  }
} finally {
  await db.end();
}
