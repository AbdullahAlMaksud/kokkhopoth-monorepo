import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  href: string;
  children: string;
  back?: boolean;
  prominent?: boolean;
};

export function BrowseButton({ href, children, back, prominent }: Props) {
  const Icon = back ? ArrowLeft : ArrowRight;
  return (
    <Button
      asChild
      variant={prominent ? "default" : "outline"}
      className={cn(
        "group w-fit max-w-full rounded-full font-semibold motion-reduce:transition-none",
        prominent
          ? "h-12 gap-3 bg-[#122039] text-base text-white shadow-sm hover:bg-[#233957] has-[>svg]:px-6"
          : "min-h-11 h-auto whitespace-normal text-center text-sm sm:text-base has-[>svg]:px-3 sm:has-[>svg]:px-4",
      )}
    >
      <Link href={href}>
        {children}
        <Icon
          aria-hidden="true"
          className={cn(
            "size-[18px] motion-safe:transition-transform",
            prominent && "text-[#ffbd70]",
            back
              ? "order-first motion-safe:group-hover:-translate-x-1"
              : "motion-safe:group-hover:translate-x-1",
          )}
        />
      </Link>
    </Button>
  );
}
