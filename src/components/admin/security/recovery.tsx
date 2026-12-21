"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Brand } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordPair, useSecureForm } from "./fields";
import styles from "./security.module.css";

export function Recovery() {
  const [grant, setGrant] = useState<{
    access_token: string;
    refresh_token: string;
  }>();
  const [invalid, setInvalid] = useState(false);
  const form = useSecureForm();
  const read = useRef(false);
  useEffect(() => {
    if (read.current || !location.hash) return;
    read.current = true;
    const hash = new URLSearchParams(location.hash.slice(1));
    history.replaceState(history.state, "", location.pathname);
    const access_token = hash.get("access_token"),
      refresh_token = hash.get("refresh_token");
    if (
      access_token &&
      refresh_token &&
      ["recovery", "invite"].includes(hash.get("type") ?? "")
    ) {
      setGrant({ access_token, refresh_token });
    } else setInvalid(true);
  }, []);
  return (
    <main className="auth">
      <form
        method="post"
        className={styles.recovery}
        key={grant ? "reset" : "request"}
        onSubmit={(e) =>
          form.submit(
            e,
            grant ? "reset-password" : "request-password-reset",
            grant,
          )
        }
      >
        <Brand />
        <h1>{grant ? "নতুন পাসওয়ার্ড সেট করুন" : "পাসওয়ার্ড ভুলে গেছেন?"}</h1>
        {form.result ? (
          <p role="status">
            {grant
              ? "পাসওয়ার্ড সেট হয়েছে। নতুন পাসওয়ার্ড দিয়ে লগইন করুন।"
              : "অ্যাকাউন্ট থাকলে আপনার ইমেইলে লিংক পাঠানো হবে। স্প্যাম ফোল্ডারও দেখুন।"}
          </p>
        ) : (
          <>
            {invalid && <p role="alert">লিংকটি আর কার্যকর নেই। নতুন লিংক নিন।</p>}
            {grant ? (
              <PasswordPair />
            ) : (
              <label>
                লগইন ইমেইল
                <Input
                  required
                  type="email"
                  name="email"
                  autoComplete="username"
                  maxLength={254}
                />
              </label>
            )}
            {form.error && <p role="alert">{form.error}</p>}
            <Button disabled={form.busy}>
              {form.busy
                ? "অপেক্ষা করুন…"
                : grant
                  ? "নতুন পাসওয়ার্ড সংরক্ষণ করুন"
                  : "রিসেট লিংক পাঠান"}
            </Button>
            {grant && form.error && (
              <button
                type="button"
                onClick={() => {
                  form.clear();
                  setGrant(undefined);
                }}
              >
                নতুন লিংক নিন
              </button>
            )}
          </>
        )}
        <Link
          href="/admin"
          className="text-center underline underline-offset-4"
        >
          লগইনে ফিরুন
        </Link>
      </form>
    </main>
  );
}
