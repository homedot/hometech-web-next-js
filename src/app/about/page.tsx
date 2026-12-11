import type { Metadata } from "next";
import { heroStats, workSteps } from "@/constants/content";
import { images } from "@/constants/images";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TrustBar } from "@/components/sections/TrustBar";
import { HowWeWork } from "@/components/sections/HowWeWork";

export const metadata: Metadata = {
  title: "About",
  description: "Who we are and how Hometech helps builders and developers grow.",
};

const values = [
  {
    title: "One partner, fewer vendors",
    text: "Products, services and marketing under one roof, so your site team deals with a single account manager instead of a dozen suppliers.",
  },
  {
    title: "Builder-first pricing",
    text: "Wholesale schedules locked against your BOQ. No surprises between the first slab and the final handover.",
  },
  {
    title: "Growth after handover",
    text: "We stay on after the build — launching campaigns, producing content and keeping your next project's pipeline full.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="Built around the people who build."
        description="Hometech Construction Solutions (HCS) started as a supply desk for a handful of local builders. Today we support developers across trading, services, marketing and digital."
        crumbs={[{ label: "About" }]}
        image={images.partnership}
      />

      <section className="bg-light-surface py-section-xl">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-xl px-gutter-lg lg:grid-cols-12">
          <SectionHeading
            title="Our Story"
            description={`We noticed builders spending as much time chasing vendors as they did building. So we brought the pieces together: material trading, technical services, launch marketing and the digital tools that sell units. ${workSteps.length} simple steps, one team.`}
            className="lg:col-span-6"
          />

          <div className="grid grid-cols-3 gap-gutter-md self-center lg:col-span-6">
            {heroStats.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 120} from="scale">
                <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-lg text-center">
                  <CountUp
                    value={stat.value}
                    suffix={stat.suffix}
                    className="font-headline text-headline-md tabular-nums text-secondary-40"
                  />
                  <p className="font-body text-body-sm text-light-on-surface-variant">{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <TrustBar />

      <section className="bg-light-surface py-section-xl">
        <div className="mx-auto max-w-7xl px-gutter-lg">
          <SectionHeading title="What We Stand For" className="mb-section-sm" />
          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
            {values.map((value, i) => (
              <Reveal key={value.title} delay={i * 120}>
                <div className="h-full rounded-lg border-l-4 border-warm-gold bg-light-surface-container-low p-gutter-lg transition-transform duration-300 hover:-translate-y-1">
                  <h3 className="mb-gutter-sm font-headline text-title-lg text-deep-navy">{value.title}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{value.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <HowWeWork />

      <section className="bg-deep-navy py-section-lg text-center text-pure-white">
        <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-gutter-lg px-gutter-lg">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">Have a project coming up?</h2>
          <ButtonLink href="/#contact">Talk to our B2B desk</ButtonLink>
        </Reveal>
      </section>
    </>
  );
}
