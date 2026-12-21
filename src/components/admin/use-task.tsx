import { useState, useTransition } from "react";
export function useTask() {
  const [status, report] = useState("");
  const [pending, start] = useTransition();
  function run(action: () => Promise<void>) {
    report("");
    start(async () => {
      try {
        await action();
      } catch {
        report("কাজটি সম্পন্ন হয়নি। সংযোগ যাচাই করে আবার চেষ্টা করুন।");
      }
    });
  }
  return {
    pending,
    run,
    report,
    feedback: <p role="status">{pending ? "কাজ চলছে…" : status}</p>,
  };
}
