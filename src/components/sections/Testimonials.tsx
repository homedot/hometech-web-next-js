"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { testimonials } from "@/constants/content";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";

// Long quotes stay up long enough to read (~4 words a second), never less than 8s
const readingTime = (quote: string) => Math.max(8000, quote.split(/\s+/).length * 240);

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const duration = readingTime(testimonials[index].quote);

  const go = useCallback((step: number) => {
    setIndex((i) => (i + step + testimonials.length) % testimonials.length);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => go(1), duration);
    return () => clearTimeout(timer);
  }, [index, paused, go, duration]);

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
            onFocus={() => setPaused(true)}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
            className="relative overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg shadow-[0_8px_30px_rgba(11,31,58,0.06)] md:p-gutter-xl"
          >
            <Icon
              name="format_quote"
              filled
              className="pointer-events-none absolute -right-2 -top-4 text-[140px] text-warm-gold/10"
            />

            {/* Every slide sits in the same grid cell, so the card is as tall as the longest quote and never jumps */}
            <div className="grid">
              {testimonials.map((item, i) => {
                const active = i === index;
                return (
                  <figure
                    key={item.name}
                    aria-hidden={!active}
                    className={cn(
                      "flex flex-col items-center gap-gutter-lg [grid-area:1/1] md:flex-row md:items-start md:gap-gutter-xl",
                      active ? "animate-fade-swap" : "invisible opacity-0",
                    )}
                  >
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-warm-gold md:h-28 md:w-28">
                      <Image src={item.avatar} alt={item.name} fill sizes="112px" className="object-cover" />
                    </div>
                    <div className="flex flex-col gap-gutter-md">
                      <blockquote className="text-pretty font-body text-body-md text-deep-navy md:text-body-lg">
                        {item.quote}
                      </blockquote>
                      <figcaption className="text-center md:text-left">
                        <p className="font-headline text-title-md text-deep-navy">{item.name}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">{item.role}</p>
                      </figcaption>
                    </div>
                  </figure>
                );
              })}
            </div>

            {/* progress dots double as an autoplay timer */}
            <div className="mt-gutter-lg flex justify-center gap-2 md:justify-start md:pl-[144px]">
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
                        animation: paused ? "none" : `progress-fill ${duration}ms linear forwards`,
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
