"use client";
import { useState } from "react";
import { Brand } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { destination } from "@/lib/admin-destination";

export function LoginForm({
  next,
  configured,
}: {
  next: string;
  configured: boolean;
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <form
      method="post"
      onSubmit={async (event) => {
        event.preventDefault();
        const inputs = new FormData(event.currentTarget);
        setPending(true);
        setError("");
        try {
          const res = await fetch("/api/auth/sign-in/email", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              email: String(inputs.get("email")).trim().toLowerCase(),
              password: inputs.get("password"),
              rememberMe: false,
            }),
          });
          if (res.ok) {
            location.replace(destination(next));
            return;
          }
          setError(
            res.status === 429
              ? "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।"
              : res.status >= 500
                ? "লগইন সেবা আপাতত পাওয়া যাচ্ছে না।"
                : "ইমেইল বা পাসওয়ার্ড সঠিক নয়।",
          );
        } catch {
          setError("সংযোগ যাচাই করে আবার চেষ্টা করুন।");
        }
        setPending(false);
      }}
    >
      <Brand />
      <h1>সম্পাদকের প্রবেশ</h1>
      {configured ? (
        <>
          <label>
            ইমেইল
            <Input
              type="email"
              name="email"
              required
              autoComplete="username"
              placeholder="editor@example.com"
            />
          </label>
          <label>
            পাসওয়ার্ড
            <Input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <Button disabled={pending}>
            {pending ? "যাচাই হচ্ছে…" : "প্রবেশ করুন"}
          </Button>
        </>
      ) : (
        <p>সম্পাদকের লগইন কনফিগার করা হয়নি।</p>
      )}
    </form>
  );
}
