import { entries, schedule } from "@/lib/db";
import { checkAccess } from "@/server/access";
import { Screen } from "@/components/admin/screen";
import { Posts } from "@/components/admin/post-list";
export const metadata = { title: "লেখা ও পিন" };
export default async function PostsPage() {
  await checkAccess("/admin/posts");
  const [posts, calendar] = await Promise.all([entries(true), schedule()]);
  return (
    <Screen section="posts">
      <Posts
        posts={posts.map(({ story, published }) => ({
          story: { ...story, richText: undefined, paragraphs: [] },
          published,
        }))}
        calendar={calendar}
      />
    </Screen>
  );
}
