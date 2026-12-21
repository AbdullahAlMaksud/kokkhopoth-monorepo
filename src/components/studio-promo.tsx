import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import { facebook, youtube } from "@/lib/channel.mjs";
import { BannerActions, BannerLabel } from "./banner";
import styles from "./landing.module.css";
export function StudioPromo() {
  return (
    <section className={styles.ad} id="studio">
      <div>
        <BannerLabel>কক্ষপথ স্টুডিও</BannerLabel>
        <h2>এমন ভিডিও বানাতে চান?</h2>
        <p>
          আপনার গল্পটা আমাদের জানান। স্ক্রিপ্ট থেকে অ্যানিমেশন, আপনার জন্য ভিডিও তৈরি
          করবে কক্ষপথ।
        </p>
        <BannerActions>
          <a href={facebook} target="_blank" rel="noopener">
            ফেসবুকে যোগাযোগ করুন <ArrowUpRight size={18} />
          </a>
          <Link href="/studio-demo">
            নিজে বানিয়ে দেখুন <Play size={16} />
          </Link>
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
