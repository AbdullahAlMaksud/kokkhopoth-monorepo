import { EyeOff, FilePenLine, Save, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

export function VideoActions({ published }: { published?: boolean }) {
  return (
    <>
      <Button
        name="state"
        value={published ? "publish" : "draft"}
        variant={published === undefined ? "outline" : "default"}
      >
        {published === undefined ? (
          <>
            <FilePenLine /> খসড়া রাখুন
          </>
        ) : (
          <>
            <Save /> সংরক্ষণ
          </>
        )}
      </Button>
      <Button
        name="state"
        value={published ? "draft" : "publish"}
        variant={published === undefined ? "default" : "outline"}
      >
        {published ? (
          <>
            <EyeOff /> প্রকাশ তুলে নিন
          </>
        ) : (
          <>
            <Send /> প্রকাশ করুন
          </>
        )}
      </Button>
    </>
  );
}
