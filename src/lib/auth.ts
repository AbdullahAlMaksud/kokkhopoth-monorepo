import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { authDatabase, authOptions } from "./auth-options.mjs";
import { hasStorage } from "./db";

const editor = process.env.ADMIN_EMAIL?.trim().toLowerCase();
export const configured = !!(
  hasStorage &&
  editor &&
  process.env.BETTER_AUTH_URL &&
  (process.env.BETTER_AUTH_SECRET?.length ?? 0) >= 32
);
function init() {
  const db = authDatabase(!process.env.DATABASE_URL);
  return betterAuth({ ...authOptions(db), plugins: [nextCookies()] });
}
let instance: ReturnType<typeof init> | undefined;
export function getAuth() {
  if (!configured) throw new Error("Better Auth is not configured");
  return (instance ??= init());
}
export async function authorized() {
  const requestHeaders = await headers();
  if (!configured) return false;
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  return !!session && session.user.email.toLowerCase() === editor;
}
export async function clearSession() {
  if (configured) await getAuth().api.signOut({ headers: await headers() });
}
