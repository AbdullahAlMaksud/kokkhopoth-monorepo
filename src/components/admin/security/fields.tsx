"use client";
import { useState, type FormEvent } from "react";

import { Input } from "@/components/ui/input";

export function CurrentPassword() {
  return (
    <label>
      বর্তমান পাসওয়ার্ড
      <Input
        type="password"
        autoComplete="current-password"
        name="password"
        maxLength={128}
        required
      />
    </label>
  );
}
export function PasswordPair() {
  return (
    <>
      <label>
        নতুন পাসওয়ার্ড
        <Input
          type="password"
          name="newPassword"
          autoComplete="new-password"
          required
          minLength={16}
          maxLength={128}
        />
        <small>১৬ থেকে ১২৮ অক্ষর ব্যবহার করুন।</small>
      </label>
      <label>
        নতুন পাসওয়ার্ড আবার লিখুন
        <Input
          type="password"
          name="confirm"
          autoComplete="new-password"
          required
          minLength={16}
          maxLength={128}
        />
      </label>
    </>
  );
}
type Result = { ok: boolean };
export function useSecureForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result>();
  function clear() {
    setError("");
    setResult(undefined);
  }
  async function submit(
    event: FormEvent<HTMLFormElement>,
    action: string,
    extra: object = {},
    done?: () => void,
  ) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    clear();
    if (data.newPassword && data.newPassword !== data.confirm) {
      setError("দুটি পাসওয়ার্ড মিলছে না।");
      return;
    }
    delete data.confirm;
    setBusy(true);
    const reset = action === "reset-password";
    const mail = action === "request-password-reset";
    try {
      const response = await fetch(
        reset || mail ? "/api/auth/" + action : "/api/admin/security",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            ...data,
            ...extra,
            ...(reset || mail ? {} : { action }),
          }),
        },
      );
      const json = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(
          response.status === 429
            ? "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পর চেষ্টা করুন।"
            : json.error || "অনুরোধ সম্পন্ন হয়নি। আবার চেষ্টা করুন।",
        );
        return;
      }
      form.reset();
      setResult({ ok: true });
      done?.();
    } catch {
      setError("সংযোগ যাচাই করে আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, result, submit, clear };
}
