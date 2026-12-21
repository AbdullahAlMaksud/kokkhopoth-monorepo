import { Button } from "./ui/button";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import { facebook, youtube } from "@/lib/channel.mjs";
import { BannerActions, BannerLabel } from "./banner";
import styles from "./landing.module.css";
export function StudioPromo({
  standalone = false,
}: { standalone?: boolean } = {}) {
  const Heading = standalone ? "h1" : "h2";
  return (
    <section className={styles.ad} id="studio">
      <div>
        <BannerLabel>কক্ষপথ স্টুডিও</BannerLabel>
        <Heading>আপনার জন্য শর্ট ভিডিও</Heading>
        <p>
          ইউটিউব শর্টস বা ফেসবুক রিলসের জন্য ভিডিও দরকার? আপনার বিষয় আর পছন্দের
          স্টাইল জানান। স্ক্রিপ্ট থেকে সম্পাদনা পর্যন্ত কাজটা করবে কক্ষপথ।
        </p>
        <BannerActions>
          <Button asChild>
            <a href={facebook} target="_blank" rel="noopener">
              ফেসবুকে অর্ডার করুন <ArrowUpRight size={18} />
            </a>
          </Button>
          <Button asChild>
            <Link href="/videos">
              নমুনা দেখুন <Play size={16} />
            </Link>
          </Button>
        </BannerActions>
      </div>
    </section>
  );
}
export function SocialLinks() {
  return (
    <div className={styles.social}>
      <a href={youtube} target="_blank" rel="noopener">
        YouTube <ArrowUpRight size={16} />
      </a>
      <a href={facebook} target="_blank" rel="noopener">
        Facebook <ArrowUpRight size={16} />
      </a>
    </div>
  );
}
