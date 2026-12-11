"use client";

import { useCountUp } from "@/hooks/useCountUp";
import { useInView } from "@/hooks/useInView";
import { formatNumber } from "@/lib/utils";

type CountUpProps = {
  value: number;
  suffix?: string;
  className?: string;
  duration?: number;
};

export function CountUp({ value, suffix = "", className, duration }: CountUpProps) {
  const { ref, inView } = useInView<HTMLParagraphElement>({ threshold: 0.4 });
  const current = useCountUp(value, inView, duration);

  return (
    <p ref={ref} className={className}>
      {/* screen readers get the final number straight away */}
      <span className="sr-only">
        {formatNumber(value)}
        {suffix}
      </span>
      <span aria-hidden="true">
        {formatNumber(current)}
        {suffix}
      </span>
    </p>
  );
}
