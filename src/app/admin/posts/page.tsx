import { entries, schedule } from "@/lib/db";
import { checkAccess, Screen } from "../screen";
import { Posts } from "../desk";
export const metadata = { title: "লেখা ও পিন" };
export default async function PostsPage() {
  await checkAccess("/admin/posts");
  const [posts, calendar] = await Promise.all([entries(true), schedule()]);
  return (
    <Screen section="posts">
      <Posts
        posts={posts.map(({ story, published }) => ({
          story: { ...story, paragraphs: [] },
          published,
        }))}
        calendar={calendar}
      />
    </Screen>
  );
}
