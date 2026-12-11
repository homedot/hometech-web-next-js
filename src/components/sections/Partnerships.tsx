import Image from "next/image";
import { partnerships } from "@/constants/content";
import { images } from "@/constants/images";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Partnerships() {
  return (
    <section id="partnerships" className="bg-light-surface py-section-xl">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-lg lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-6">
          <SectionHeading
            title="Partnership & Affiliation"
            description="Expand your reach across the construction ecosystem through structured B2B alliances with Hometech."
          />

          <div className="flex flex-col gap-gutter-md">
            {partnerships.map((item, i) => (
              <Reveal key={item.title} from="left" delay={i * 120}>
                <div className="group flex items-start gap-gutter-md rounded-lg border border-transparent bg-light-surface-container-low p-gutter-md transition-all duration-300 hover:translate-x-1.5 hover:border-warm-gold/50 hover:bg-light-surface hover:shadow-[0_8px_30px_rgba(11,31,58,0.08)]">
                  <Icon
                    name={item.icon}
                    className="text-secondary-40 transition-transform duration-300 group-hover:scale-125"
                  />
                  <div>
                    <h3 className="font-headline text-title-md text-deep-navy">{item.title}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{item.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={400}>
            <ButtonLink href="/#contact">Become a Partner</ButtonLink>
          </Reveal>
        </div>

        <Reveal from="right" className="lg:col-span-6">
          <div className="group relative h-[460px] overflow-hidden rounded-lg shadow-[0_12px_36px_rgba(11,31,58,0.12)]">
            <Image
              src={images.partnership}
              alt="Construction executives forming a B2B partnership"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover transition-transform duration-[1.2s] ease-smooth group-hover:scale-105"
            />
            {/* light sweep on hover */}
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-pure-white/20 to-transparent transition-transform duration-1000 ease-smooth group-hover:translate-x-full" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
