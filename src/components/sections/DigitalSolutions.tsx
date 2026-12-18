"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { digitalTabs, serviceOptions } from "@/constants/content";
import { useEnquiry } from "@/context/EnquiryContext";
import { cn } from "@/lib/utils";
import type { DigitalTabKey } from "@/types";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SECTION_NAVIGATE_EVENT, SectionLink, type SectionNavigateDetail } from "@/components/ui/SectionLink";

export function DigitalSolutions() {
  const [activeKey, setActiveKey] = useState<DigitalTabKey>("web");
  const tab = digitalTabs.find((t) => t.key === activeKey)!;
  const { prefill } = useEnquiry();

  // Each tab maps to the matching option in the contact form's Service list
  const auditService: Record<DigitalTabKey, string> = {
    web: "Web Development",
    marketing: "Digital Marketing",
    content: "Content Creation",
  };
  const requestAudit = () => {
    const service = serviceOptions.find((o) => o === auditService[tab.key]) ?? serviceOptions[0];
    prefill({ service, message: `Requesting a digital audit for ${tab.title.toLowerCase()}.` });
  };

  // "Learn more" on a service card can ask for a specific tab
  useEffect(() => {
    const onNavigate = (e: Event) => {
      const { id, tab } = (e as CustomEvent<SectionNavigateDetail>).detail;
      const match = digitalTabs.find((t) => t.key === tab);
      if (id === "digital-solutions" && match) setActiveKey(match.key);
    };
    window.addEventListener(SECTION_NAVIGATE_EVENT, onNavigate);
    return () => window.removeEventListener(SECTION_NAVIGATE_EVENT, onNavigate);
  }, []);

  return (
    <section id="digital-solutions" className="bg-light-surface py-section-xl">
      <div className="mx-auto max-w-7xl px-gutter-lg">
        <div className="mb-section-sm flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end">
          <SectionHeading
            title="Digital Solutions for Builders"
            description="Modern digital infrastructure built specifically for construction & property firms."
          />

          <Reveal delay={150}>
            <div role="tablist" className="flex flex-wrap gap-gutter-sm">
              {digitalTabs.map((t) => {
                const selected = t.key === activeKey;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls="digital-panel"
                    onClick={() => setActiveKey(t.key)}
                    className={cn(
                      "rounded-full px-gutter-md py-2.5 font-label text-label-md transition-all duration-300 active:scale-95",
                      selected
                        ? "bg-deep-navy text-pure-white shadow-[0_6px_18px_rgba(11,31,58,0.25)]"
                        : "bg-light-surface-container-low text-deep-navy hover:bg-light-surface-container-high",
                    )}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>

        <Reveal from="scale">
          <div
            id="digital-panel"
            role="tabpanel"
            className="grid grid-cols-1 items-center gap-gutter-xl rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-lg md:p-gutter-xl lg:grid-cols-12"
          >
            {/* key forces a remount so the swap animation replays on every tab change */}
            <div key={`text-${tab.key}`} className="flex animate-fade-swap flex-col gap-gutter-md lg:col-span-5">
              <h3 className="font-headline text-headline-sm text-deep-navy">{tab.title}</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">{tab.description}</p>
              <SectionLink
                href="/#contact"
                onClick={requestAudit}
                className="group inline-flex items-center gap-gutter-xs self-start font-label text-label-lg text-deep-navy hover:text-secondary-40"
              >
                <span>Request a Digital Audit</span>
                <Icon name="arrow_forward" className="transition-transform duration-300 group-hover:translate-x-1" />
              </SectionLink>
            </div>

            {/* Laptop + phone mockup */}
            <div className="flex items-end justify-center gap-gutter-md lg:col-span-7">
              <div className="w-full max-w-md rounded-lg border border-primary-30 bg-deep-navy p-3 shadow-xl transition-transform duration-500 ease-smooth hover:-translate-y-1.5">
                <div className="mb-2 flex gap-1.5 px-1">
                  <span className="h-2 w-2 rounded-full bg-error/70" />
                  <span className="h-2 w-2 rounded-full bg-warm-gold/70" />
                  <span className="h-2 w-2 rounded-full bg-success/70" />
                </div>
                <div className="overflow-hidden rounded bg-light-surface">
                  <div key={`laptop-${tab.key}`} className="relative h-56 animate-fade-swap">
                    <Image src={tab.laptopImage} alt="Desktop builder website mockup" fill sizes="448px" className="object-cover" />
                  </div>
                  <div className="flex items-center justify-between p-3">
                    <span className="font-headline text-label-md text-deep-navy">{tab.laptopLabel}</span>
                    <span className="flex items-center gap-1.5 rounded bg-warm-gold px-2 py-0.5 font-label text-label-sm text-deep-navy">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-deep-navy opacity-60" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-deep-navy" />
                      </span>
                      Live
                    </span>
                  </div>
                </div>
              </div>

              <div className="hidden w-36 shrink-0 animate-float-late rounded-xl border border-primary-30 bg-deep-navy p-2 shadow-xl sm:block">
                <div className="overflow-hidden rounded-lg bg-light-surface">
                  <div key={`phone-${tab.key}`} className="relative h-40 animate-fade-swap [animation-delay:120ms]">
                    <Image src={tab.phoneImage} alt="Mobile builder view" fill sizes="144px" className="object-cover" />
                  </div>
                  <div className="p-2">
                    <span className="block font-label text-label-sm text-deep-navy">Mobile Ready</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
