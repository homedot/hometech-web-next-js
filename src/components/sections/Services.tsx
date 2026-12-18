import { services } from "@/constants/content";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLink } from "@/components/ui/SectionLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

export function Services() {
  return (
    <section id="services" className="bg-light-surface py-section-xl">
      <div className="mx-auto max-w-7xl px-gutter-lg">
        <SectionHeading
          title="What We Do"
          description="Seven specialized B2B divisions engineered to supply, market, and scale your construction and real estate operations."
          className="mb-section-sm max-w-2xl"
        />

        <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => (
            <Reveal key={service.title} delay={(i % 3) * 110} className="h-full">
              <SpotlightCard className="group flex h-full flex-col justify-between gap-gutter-md overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg shadow-[0_8px_30px_rgba(11,31,58,0.06)] transition-all duration-300 ease-surface hover:-translate-y-1 hover:border-warm-gold hover:shadow-[0_14px_40px_rgba(201,162,77,0.18)]">
                {/* gold line that sweeps across the top on hover */}
                <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-warm-gold transition-transform duration-500 ease-smooth group-hover:scale-x-100" />

                <div className="flex flex-col gap-gutter-md">
                  <div className="flex h-12 w-12 items-center justify-center rounded-md bg-light-surface-container-low text-secondary-40 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-deep-navy group-hover:text-warm-gold">
                    <Icon name={service.icon} className="text-headline-sm" />
                  </div>
                  <h3 className="font-headline text-title-md text-deep-navy">{service.title}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{service.description}</p>
                </div>

                <SectionLink
                  href={service.href}
                  tab={service.tab}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-md text-deep-navy transition-colors group-hover:text-secondary-40"
                >
                  <span>Learn more</span>
                  <Icon
                    name="arrow_forward"
                    className="text-body-md transition-transform duration-300 group-hover:translate-x-1"
                  />
                </SectionLink>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
