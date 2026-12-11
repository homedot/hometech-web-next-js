"use client";

import { cn } from "@/lib/utils";

type SpotlightCardProps = React.HTMLAttributes<HTMLElement> & {
  children: React.ReactNode;
};

/** Card with a soft gold glow that follows the cursor. */
export function SpotlightCard({ children, className, ...props }: SpotlightCardProps) {
  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <article onMouseMove={handleMove} className={cn("spotlight", className)} {...props}>
      {children}
    </article>
  );
}
