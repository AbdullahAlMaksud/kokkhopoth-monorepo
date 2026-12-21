import { StudioPromo } from "@/components/studio-promo";
import { BrowseButton } from "@/components/browse-button";
import { VideoGrid } from "@/components/video";
import { channelClips } from "@/lib/channel-videos";
import styles from "@/components/landing.module.css";

export const metadata = {
  title: "শর্ট ভিডিও সেবা",
  description:
    "আপনার বিষয় ও পছন্দের স্টাইল জানিয়ে কক্ষপথের কাছে ইউটিউব শর্টস বা ফেসবুক রিলস তৈরির অর্ডার দিন।",
};

export default async function VideoService() {
  const clips = (await channelClips()).slice(0, 2);
  return (
    <main className={styles.home}>
      <StudioPromo standalone />
      {clips.length > 0 && (
        <section className="block">
          <div className="section-head">
            <h2>আমাদের কাজের নমুনা</h2>
            <BrowseButton href="/videos">সব ভিডিও</BrowseButton>
          </div>
          <VideoGrid clips={clips} />
        </section>
      )}
    </main>
  );
}
