import { siteConfig } from "@/constants/site";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { ContactForm } from "./ContactForm";

const contactDetails = [
  { icon: "call", text: siteConfig.phone, href: siteConfig.phoneHref },
  { icon: "mail", text: siteConfig.email, href: `mailto:${siteConfig.email}` },
  { icon: "location_on", text: siteConfig.address, href: siteConfig.mapUrl },
  { icon: "schedule", text: siteConfig.hours },
];

export function Contact() {
  return (
    <section id="contact" className="bg-light-surface py-section-xl">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-xl px-gutter-lg lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-5">
          <SectionHeading
            title="Let's Build Your Growth Together"
            description="Connect with our B2B trading, partnership, or real estate digital desk."
            descriptionSize="md"
          />

          <Reveal from="left" delay={100}>
            <ul className="flex flex-col gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-lg">
              {contactDetails.map((item) => (
                <li key={item.icon} className="group flex items-start gap-gutter-sm">
                  <Icon
                    name={item.icon}
                    className="shrink-0 text-secondary-40 transition-transform duration-300 group-hover:scale-110"
                  />
                  {item.href ? (
                    <a
                      href={item.href}
                      {...(item.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                      className="font-body text-body-sm tabular-nums text-deep-navy hover:text-secondary-40">
                      {item.text}
                    </a>
                  ) : (
                    <p className="font-body text-body-sm text-deep-navy">{item.text}</p>
                  )}
                </li>
              ))}
              <li className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
                <span className="font-label text-label-md text-deep-navy">Follow Hometech</span>
                <SocialLinks tone="light" />
              </li>
            </ul>
          </Reveal>

          <Reveal from="left" delay={200} className="flex flex-1">
            <div className="group flex min-h-[280px] flex-1 flex-col overflow-hidden rounded-lg border border-light-outline-variant bg-primary-95 transition-shadow duration-300 hover:shadow-[0_12px_32px_rgba(11,31,58,0.12)]">
              <iframe
                title="Hometech Construction Solutions office location"
                src={siteConfig.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="min-h-[200px] w-full flex-1 border-0 grayscale-[35%] transition-[filter] duration-500 group-hover:grayscale-0"
              />
              <div className="flex items-center justify-between gap-gutter-md p-gutter-md">
                <div className="flex items-start gap-gutter-sm">
                  <Icon name="location_on" filled className="text-headline-sm text-secondary-40" />
                  <div>
                    <p className="font-headline text-title-md text-deep-navy">Hometech Construction Solutions</p>
                    <a
                      href={siteConfig.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-body text-body-sm text-light-on-surface-variant hover:text-secondary-40"
                    >
                      {siteConfig.addressShort} • {siteConfig.plusCode.split(" ")[0]}
                    </a>
                  </div>
                </div>
                <a
                  href={siteConfig.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded bg-deep-navy px-3 py-2 font-label text-label-md text-pure-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-20"
                >
                  <Icon name="directions" className="text-body-md text-warm-gold" />
                  Directions
                </a>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal from="right" className="lg:col-span-7">
          <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-lg md:p-gutter-xl">
            <h3 className="mb-gutter-xs font-headline text-headline-md text-deep-navy">B2B Enquiry Form</h3>
            <p className="mb-gutter-lg font-body text-body-sm text-light-on-surface-variant">
              Tell us about your upcoming project, supply needs, or marketing goals.
            </p>
            <ContactForm />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
