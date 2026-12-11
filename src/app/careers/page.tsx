import type { Metadata } from "next";
import { jobOpenings } from "@/constants/content";
import { images } from "@/constants/images";
import { PageHeader } from "@/components/layout/PageHeader";
import { ApplicationProvider } from "@/components/careers/ApplicationProvider";
import { ApplyButton } from "@/components/careers/ApplyButton";
import { Reveal } from "@/components/ui/Reveal";
import { Careers } from "@/components/sections/Careers";

export const metadata: Metadata = {
  title: "Careers",
  description: "Open positions at Hometech Construction Solutions (HCS) in Kochi.",
};

export default function CareersPage() {
  return (
    <ApplicationProvider roles={jobOpenings.map((job) => job.title)}>
      <PageHeader
        title="Build your career with the people who build."
        description="Join the team helping builders source materials, launch projects and grow. Sales, operations, marketing and content roles in Kochi."
        crumbs={[{ label: "Careers" }]}
        image={images.siteAerial}
      />

      <Careers />

      <section className="bg-deep-navy py-section-lg text-center text-pure-white">
        <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-gutter-lg px-gutter-lg">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">
            Don&apos;t see the right role?
          </h2>
          <p className="font-body text-body-lg text-neutral-90">
            Send us your CV and tell us what you&apos;d like to work on. We&apos;ll reach out when something fits.
          </p>
          <ApplyButton variant="primary">Send your CV</ApplyButton>
        </Reveal>
      </section>
    </ApplicationProvider>
  );
}
