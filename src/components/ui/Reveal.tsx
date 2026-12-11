"use client";

import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  from?: "bottom" | "left" | "right" | "scale";
  as?: "div" | "article" | "li" | "section";
};

/** Fades + slides its content in the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0, from = "bottom", as: Tag = "div" }: RevealProps) {
  const { ref, inView } = useInView<HTMLDivElement & HTMLLIElement>();

  return (
    <Tag
      ref={ref}
      data-from={from}
      className={cn("reveal", inView && "is-visible", className)}
      style={{ "--delay": `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </Tag>
  );
}
