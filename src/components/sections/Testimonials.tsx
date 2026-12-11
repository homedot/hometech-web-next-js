"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { testimonials } from "@/constants/content";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";

const AUTOPLAY_MS = 7000;

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const item = testimonials[index];

  const go = useCallback((step: number) => {
    setIndex((i) => (i + step + testimonials.length) % testimonials.length);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => go(1), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [index, paused, go]);

  const arrowClass =
    "flex h-10 w-10 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface text-deep-navy transition-all duration-200 hover:border-warm-gold hover:bg-warm-gold active:scale-90";

  return (
    <section className="bg-light-surface-container-low py-section-xl">
      <div className="mx-auto max-w-5xl px-gutter-lg">
        <Reveal className="mb-section-sm flex items-center justify-between gap-gutter-md">
          <h2 className="font-headline text-headline-lg-mobile text-deep-navy md:text-headline-lg">
            What Builders &amp; Developers Say
          </h2>
          <div className="flex shrink-0 items-center gap-gutter-sm">
            <button type="button" aria-label="Previous testimonial" onClick={() => go(-1)} className={arrowClass}>
              <Icon name="chevron_left" />
            </button>
            <button type="button" aria-label="Next testimonial" onClick={() => go(1)} className={arrowClass}>
              <Icon name="chevron_right" />
            </button>
          </div>
        </Reveal>

        <Reveal from="scale">
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="relative overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg shadow-[0_8px_30px_rgba(11,31,58,0.06)] md:p-gutter-xl"
          >
            <Icon
              name="format_quote"
              filled
              className="pointer-events-none absolute -right-2 -top-4 text-[140px] text-warm-gold/10"
            />

            <div key={index} className="flex animate-fade-swap flex-col items-center gap-gutter-xl md:flex-row">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-warm-gold">
                <Image src={item.avatar} alt={item.name} fill sizes="96px" className="object-cover" />
              </div>
              <div className="flex flex-col gap-gutter-sm">
                <blockquote className="text-pretty font-body text-body-lg text-deep-navy">{item.quote}</blockquote>
                <div>
                  <p className="font-headline text-title-md text-deep-navy">{item.name}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{item.role}</p>
                </div>
              </div>
            </div>

            {/* progress dots double as an autoplay timer */}
            <div className="mt-gutter-lg flex justify-center gap-2 md:justify-start md:pl-[128px]">
              {testimonials.map((t, i) => (
                <button
                  key={t.name}
                  type="button"
                  aria-label={`Show testimonial from ${t.name}`}
                  onClick={() => setIndex(i)}
                  className={cn(
                    "relative h-1.5 overflow-hidden rounded-full bg-light-outline-variant transition-all duration-500",
                    i === index ? "w-10" : "w-4 hover:bg-neutral-80",
                  )}
                >
                  {i === index && (
                    <span
                      key={`${index}-${paused}`}
                      className="absolute inset-y-0 left-0 rounded-full bg-warm-gold"
                      style={{
                        animation: paused ? "none" : `progress-fill ${AUTOPLAY_MS}ms linear forwards`,
                      }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
