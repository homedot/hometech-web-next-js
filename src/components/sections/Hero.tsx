import { Fragment } from "react";
import Image from "next/image";
import { heroStats } from "@/constants/content";
import { images } from "@/constants/images";
import { siteConfig } from "@/constants/site";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { CountUp } from "@/components/ui/CountUp";
import { Icon } from "@/components/ui/Icon";

const headline = ["Powering", "Builders", "With", "Products,", "Services", "&", "Growth."];
const highlighted = new Set(["Growth."]);

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden bg-deep-navy pb-section-xl pt-36 text-pure-white">
      <Image
        src={images.heroSkyline}
        alt="Modern commercial and residential skyline development"
        fill
        priority
        sizes="100vw"
        className="animate-ken-burns object-cover"
      />
      <div className="absolute inset-0 bg-deep-navy/80" />
      {/* soft gold glow behind the stat cards */}
      <div className="pointer-events-none absolute -right-40 top-1/3 h-[480px] w-[480px] rounded-full bg-warm-gold/10 blur-3xl" />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-lg lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-7">
          <h1 className="font-headline text-display-lg-mobile text-balance text-pure-white md:text-display-lg">
            {headline.map((word, i) => (
              <Fragment key={word}>
                <span className="word-mask">
                  <span
                    className={cn(highlighted.has(word) && "text-shimmer")}
                    style={{ "--delay": `${150 + i * 70}ms` } as React.CSSProperties}
                  >
                    {word}
                  </span>
                </span>{" "}
              </Fragment>
            ))}
          </h1>

          <p className="fade-up max-w-2xl text-pretty font-body text-body-lg text-neutral-90 [--delay:700ms]">
            {siteConfig.description}
          </p>

          <div className="fade-up flex flex-wrap items-center gap-gutter-md pt-gutter-sm [--delay:850ms]">
            <ButtonLink href="/#contact">
              Connect With Us
              <Icon
                name="arrow_forward"
                className="text-body-md transition-transform duration-300 group-hover/btn:translate-x-1"
              />
            </ButtonLink>
            <ButtonLink href="/#services" variant="outline-light">
              Explore Services
            </ButtonLink>
          </div>
        </div>

        {/* Floating glass stat cards */}
        <div className="flex flex-col gap-gutter-md lg:col-span-5">
          {heroStats.map((stat, i) => (
            <div
              key={stat.label}
              className={cn("fade-up", i === 1 && "lg:ml-gutter-xl")}
              style={{ "--delay": `${900 + i * 150}ms` } as React.CSSProperties}
            >
              <div
                className={cn(
                  "group flex items-center justify-between rounded-lg border border-pure-white/20 bg-deep-navy/70 p-gutter-lg shadow-[0_20px_50px_rgba(0,0,0,0.3)] backdrop-blur-md transition-colors duration-300 hover:border-warm-gold/60",
                  i === 1 ? "animate-float-late" : "animate-float",
                )}
              >
                <div>
                  <CountUp
                    value={stat.value}
                    suffix={stat.suffix}
                    className="font-headline text-headline-lg tabular-nums text-warm-gold"
                  />
                  <p className="font-body text-body-md text-pure-white">{stat.label}</p>
                </div>
                <Icon
                  name={stat.icon!}
                  className="text-headline-lg text-warm-gold transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* scroll cue */}
      <a
        href="#services"
        aria-label="Scroll to services"
        className="fade-up absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-neutral-80 transition-colors hover:text-warm-gold md:flex [--delay:1500ms]"
      >
        <span className="font-label text-label-sm tracking-[0.2em]">SCROLL</span>
        <span className="flex h-9 w-5 justify-center rounded-full border border-current pt-1.5">
          <span className="h-2 w-0.5 animate-bounce rounded-full bg-current" />
        </span>
      </a>
    </section>
  );
}
