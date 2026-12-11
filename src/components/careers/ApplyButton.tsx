"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { useApplication } from "./ApplicationProvider";

type ApplyButtonProps = {
  role?: string;
  variant?: "outline" | "primary" | "link";
  className?: string;
  children?: React.ReactNode;
};

const variants = {
  outline:
    "border border-deep-navy px-gutter-lg py-2.5 text-label-md text-deep-navy hover:bg-deep-navy hover:text-pure-white",
  primary:
    "bg-warm-gold px-gutter-xl py-3.5 text-label-lg text-deep-navy hover:-translate-y-0.5 hover:bg-secondary-70 hover:shadow-[0_10px_24px_rgba(201,162,77,0.35)]",
  link: "text-secondary-40 underline-offset-4 hover:underline",
};

export function ApplyButton({ role, variant = "outline", className, children }: ApplyButtonProps) {
  const { openApplication } = useApplication();

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => openApplication(role)}
      className={cn(
        "group/btn inline-flex items-center justify-center gap-gutter-sm rounded font-label transition-all duration-200 active:scale-[0.97]",
        variants[variant],
        className,
      )}
    >
      {children ?? "Apply"}
      {variant !== "link" && (
        <Icon
          name="arrow_forward"
          className="text-body-md transition-transform duration-200 group-hover/btn:translate-x-0.5"
        />
      )}
    </button>
  );
}
