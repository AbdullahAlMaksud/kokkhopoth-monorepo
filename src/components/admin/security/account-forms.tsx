"use client";
import { KeyRound, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CurrentPassword, PasswordPair, useSecureForm } from "./fields";
import styles from "./security.module.css";
export function AccountForms() {
  const change = useSecureForm();
  return (
    <div className={styles.grid}>
      <form
        method="post"
        className={styles.card}
        onSubmit={(e) => change.submit(e, "change")}
      >
        <h3>
          <KeyRound />
          পাসওয়ার্ড পরিবর্তন
        </h3>
        <CurrentPassword />
        <PasswordPair />
        {change.error && <p role="alert">{change.error}</p>}
        {change.result && <p role="status">পাসওয়ার্ড বদলেছে।</p>}
        <Button disabled={change.busy}>পাসওয়ার্ড বদলান</Button>
      </form>
      <section className={styles.card}>
        <h3>
          <Mail />
          পাসওয়ার্ড ভুলে গেলে
        </h3>
        <p>
          লগইন পেজে ‘পাসওয়ার্ড ভুলে গেছেন?’ চাপুন। অ্যাকাউন্টের ইমেইলে পাঠানো লিংক
          দিয়ে নতুন পাসওয়ার্ড বেছে নিন।
        </p>
      </section>
    </div>
  );
}
