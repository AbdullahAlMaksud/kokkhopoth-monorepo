"use client";
import { useEffect } from "react";
// Dashboard invitations arrive at the configured site root with a URL fragment.
export function AuthRedirect() {
  useEffect(() => {
    const hash = new URLSearchParams(location.hash.slice(1));
    if (location.pathname !== "/") return;
    if (
      ["invite", "recovery"].includes(hash.get("type") ?? "") ||
      hash.has("error_code")
    )
      location.replace("/admin/forgot-password" + location.hash);
  }, []);
  return null;
}
