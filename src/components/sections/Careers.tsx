import { careerPerks, jobOpenings } from "@/constants/content";
import { ApplyButton } from "@/components/careers/ApplyButton";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Careers() {
  return (
    <section id="careers" className="bg-light-surface-container-low py-section-xl">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-xl px-gutter-lg lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-5">
          <SectionHeading
            title="Why Join Us"
            description="We hire people who like being close to real projects, and give them room to grow."
            descriptionSize="md"
          />

          <ul className="flex flex-col gap-gutter-md">
            {careerPerks.map((perk, i) => (
              <Reveal as="li" key={perk.title} from="left" delay={i * 120}>
                <div className="group flex items-start gap-gutter-md">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-deep-navy text-warm-gold transition-transform duration-300 group-hover:scale-110">
                    <Icon name={perk.icon} />
                  </span>
                  <div>
                    <h3 className="font-headline text-title-md text-deep-navy">{perk.title}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{perk.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-gutter-md lg:col-span-7">
          <Reveal>
            <p className="font-label text-label-md uppercase tracking-wider text-secondary-40">
              Open positions · {jobOpenings.length}
            </p>
          </Reveal>

          <ul className="flex flex-col gap-gutter-md">
            {jobOpenings.map((job, i) => (
              <Reveal as="li" key={job.title} delay={i * 100}>
                <div className="group flex flex-col gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg transition-all duration-300 hover:-translate-y-1 hover:border-warm-gold hover:shadow-[0_14px_40px_rgba(201,162,77,0.15)] sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-headline text-title-lg text-deep-navy">{job.title}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{job.description}</p>
                    <div className="flex flex-wrap gap-x-gutter-md gap-y-1 pt-1 font-label text-label-sm text-light-on-surface-variant">
                      <span className="inline-flex items-center gap-1">
                        <Icon name="work" className="text-body-md text-secondary-40" />
                        {job.department}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Icon name="location_on" className="text-body-md text-secondary-40" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Icon name="schedule" className="text-body-md text-secondary-40" />
                        {job.type}
                      </span>
                    </div>
                  </div>
                  <ApplyButton role={job.title} className="shrink-0 self-start sm:self-center" />
                </div>
              </Reveal>
            ))}
          </ul>

          <Reveal delay={200}>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Don&apos;t see your role?{" "}
              <ApplyButton variant="link">
                Send us your CV
              </ApplyButton>{" "}
              and we&apos;ll be in touch when something fits.
            </p>
          </Reveal>
        </div>
      </div>
      <div>
        
      </div>
    </section>
  );
}
<div>
  <div>
    <p>para graph data equal tto data </p>
  </div>
</div>