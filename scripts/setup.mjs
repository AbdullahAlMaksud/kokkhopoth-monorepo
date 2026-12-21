import { database } from "../src/lib/postgres.mjs";
import { stories, pins } from "../src/lib/content.ts";
import { uploads } from "../src/lib/channel.mjs";
import { schema } from "../src/lib/schema.mjs";
try {
  process.loadEnvFile(".env.local");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const pool = database();
const client = await pool.connect();
try {
  await client.query("BEGIN");
  for (const statement of schema) await client.query(statement);
  for (const [index, story] of stories.entries()) {
    await client.query(
      "INSERT INTO articles (id,payload,published,updated) VALUES ($1,$2,1,$3) ON CONFLICT DO NOTHING",
      [
        story.id,
        JSON.stringify(story),
        new Date(Date.UTC(2026, 11, 19, 0, 0, 0) - index * 1000).toISOString(),
      ],
    );
  }
  for (const [day, id] of Object.entries(pins))
    await client.query(
      "INSERT INTO daily_pins (day,story_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
      [day, id],
    );
  for (const [index, [id, title]] of uploads.entries())
    await client.query(
      "INSERT INTO channel_videos (youtube_id,title,published,updated) VALUES ($1,$2,true,now() - $3::integer * interval '1 second') ON CONFLICT DO NOTHING",
      [id, title, index],
    );
  await client.query("COMMIT");
  console.log("PostgreSQL schema ready");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
