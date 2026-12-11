"use client";

import Image from "next/image";
import { campaignResults, leadFunnel } from "@/constants/content";
import { images } from "@/constants/images";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function RealEstate() {
  const { ref: funnelRef, inView: funnelVisible } = useInView<HTMLDivElement>({ threshold: 0.3 });

  return (
    <section id="real-estate" className="relative overflow-hidden bg-deep-navy py-section-xl text-pure-white">
      {/* subtle blueprint grid */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:48px_48px]" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-lg lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-6">
          <SectionHeading
            dark
            title="Real Estate Marketing Built to Sell Out Developments"
            description="We partner with residential and commercial developers to turn under-construction inventory into booked units through targeted buyer funnels."
          />

          <div className="grid grid-cols-3 gap-gutter-md">
            {campaignResults.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 120} from="scale">
                <div className="h-full rounded-lg border border-pure-white/10 bg-primary-20 p-gutter-md transition-colors duration-300 hover:border-warm-gold/50">
                  <CountUp
                    value={stat.value}
                    suffix={stat.suffix}
                    duration={2200}
                    className="font-headline text-title-lg tabular-nums text-warm-gold sm:text-headline-md"
                  />
                  <p className="font-body text-body-sm text-neutral-90">{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:col-span-6">
          <Reveal from="right">
            <div className="group h-full overflow-hidden rounded-lg border border-pure-white/15 bg-primary-20">
              <div className="relative h-44 overflow-hidden">
                <Image
                  src={images.villa}
                  alt="Developer property showcase"
                  fill
                  sizes="(min-width: 640px) 25vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-110"
                />
                <span className="absolute left-3 top-3 rounded-full bg-warm-gold px-2.5 py-0.5 font-label text-label-sm text-deep-navy">
                  Case study
                </span>
              </div>
              <div className="p-gutter-md">
                <p className="font-headline text-title-md text-pure-white">Oakridge Residences</p>
                <p className="font-body text-body-sm text-neutral-90">92% Sold in 120 Days</p>
              </div>
            </div>
          </Reveal>

          <Reveal from="right" delay={150}>
            <div
              ref={funnelRef}
              className="flex h-full flex-col justify-between gap-gutter-sm rounded-lg border border-pure-white/15 bg-primary-20 p-gutter-lg"
            >
              <p className="font-headline text-title-md text-warm-gold">Lead-Gen Funnel</p>
              <div className="flex flex-col gap-gutter-sm">
                {leadFunnel.map((row, i) => (
                  <div
                    key={row.label}
                    className={cn(
                      "relative flex justify-between overflow-hidden rounded px-3 py-2 text-body-sm transition-all duration-700 ease-smooth",
                      row.filled ? "bg-warm-gold font-semibold text-deep-navy" : "bg-deep-navy",
                      funnelVisible ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0",
                    )}
                    style={{ transitionDelay: `${i * 140}ms` }}
                  >
                    {/* bar showing how much of the top of the funnel survives this stage */}
                    {!row.filled && (
                      <span
                        className="absolute inset-y-0 left-0 bg-warm-gold/10 transition-[width] duration-1000 ease-smooth"
                        style={{ width: funnelVisible ? `${row.width}%` : "0%", transitionDelay: `${300 + i * 140}ms` }}
                      />
                    )}
                    <span className={cn("relative", !row.filled && "text-neutral-90")}>{row.label}</span>
                    <span
                      className={cn(
                        "relative tabular-nums",
                        !row.filled && (row.gold ? "text-warm-gold" : "text-pure-white"),
                      )}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
