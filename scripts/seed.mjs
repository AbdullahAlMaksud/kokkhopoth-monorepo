// Generate idempotent, public content only. Run after all schema migrations.
import { stories, pins } from "../src/lib/content.ts";
import { uploads } from "../src/lib/channel.mjs";
function literal(text) {
  return "'" + text.replaceAll("'", "''") + "'";
}
console.log("begin;");
for (const [index, story] of stories.entries()) {
  console.log(
    `insert into public.articles(id,payload,published,updated) values (${literal(story.id)},${literal(JSON.stringify(story))}::jsonb,true,now()-interval '${index} seconds') on conflict do nothing;`,
  );
}
for (const [day, id] of Object.entries(pins))
  console.log(
    `insert into public.daily_pins values (${literal(day)},${literal(id)}) on conflict do nothing;`,
  );
for (const [index, [id, title]] of uploads.entries())
  console.log(
    `insert into public.channel_videos(youtube_id,title,published,updated) values (${literal(id)},${literal(title)},true,now()-interval '${index} seconds') on conflict do nothing;`,
  );
console.log("commit;");
