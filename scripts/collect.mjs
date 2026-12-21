import { refreshFeed } from "../src/lib/collect.mjs";
import { publicClient } from "../src/lib/supabase/client.ts";
const db = publicClient();
const { error } = await db.auth.signInWithPassword({
  email: process.env.EDITOR_EMAIL,
  password: process.env.EDITOR_PASSWORD,
});
if (error) throw Error("Provide an authorized editor login for this command");
try {
  const result = await refreshFeed(db);
  console.log(result);
  if (result.failed.length) process.exitCode = 1;
} finally {
  await db.auth.signOut({ scope: "local" });
}
