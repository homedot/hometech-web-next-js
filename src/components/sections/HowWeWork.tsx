import { workSteps } from "@/constants/content";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function HowWeWork() {
  return (
    <section className="bg-light-surface-container-low py-section-xl">
      <div className="mx-auto max-w-7xl px-gutter-lg">
        <SectionHeading
          title="How We Work"
          description="A structured B2B engagement model from initial brief to ongoing supply & growth."
          className="mb-section-sm max-w-2xl"
        />

        <ol className="grid grid-cols-1 gap-gutter-lg md:grid-cols-4">
          {workSteps.map((step, i) => {
            const last = i === workSteps.length - 1;
            return (
              <Reveal as="li" key={step.title} delay={i * 150} className="relative">
                <div className="group flex h-full flex-col gap-gutter-sm rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg transition-all duration-300 hover:-translate-y-1 hover:border-warm-gold hover:shadow-[0_14px_40px_rgba(201,162,77,0.15)]">
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full font-headline text-title-md tabular-nums transition-transform duration-500 group-hover:rotate-[360deg]",
                      last ? "bg-warm-gold text-deep-navy" : "bg-deep-navy text-warm-gold",
                    )}
                  >
                    {i + 1}
                  </span>
                  <h3 className="font-headline text-title-lg text-deep-navy">{step.title}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{step.description}</p>
                </div>

                {/* dashed connector to the next card (desktop only) */}
                {!last && (
                  <span className="absolute -right-gutter-lg top-[42px] hidden h-px w-gutter-lg border-t-2 border-dashed border-warm-gold/60 md:block" />
                )}
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
