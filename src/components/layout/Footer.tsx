import { footerLinks, siteConfig } from "@/constants/site";
import { Logo } from "./Logo";
import { SectionLink } from "@/components/ui/SectionLink";
import { SocialLinks } from "@/components/ui/SocialLinks";

export function Footer() {
  return (
    <footer className="bg-deep-navy pb-gutter-xl pt-section-md text-pure-white">
      <div className="mx-auto max-w-7xl px-gutter-lg">
        <div className="grid grid-cols-1 gap-gutter-xl border-b border-primary-30 pb-gutter-xl md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-gutter-md">
            <Logo tone="light" className="self-start" />
            <p className="font-body text-body-sm text-neutral-80">
              B2B supplier of building products, professional services, real
              estate marketing, and digital solutions for builders and
              developers.
            </p>
          </div>
          <FooterColumn title="Quick Links" links={footerLinks.quick} />
          <FooterColumn title="Services" links={footerLinks.services} />
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="mb-gutter-xs font-headline text-title-md text-warm-gold">
              Follow Us
            </h3>
            <SocialLinks />
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-gutter-md pt-gutter-lg sm:flex-row">
          <p className="font-body text-body-sm text-neutral-80">
            © 2026 {siteConfig.name}
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div className="flex flex-col gap-gutter-sm">
      <h3 className="mb-gutter-xs font-headline text-title-md text-warm-gold">
        {title}
      </h3>
      {links.map((link) => (
        // Only the text slides on hover; moving the link itself pulled it out from under the cursor
        <SectionLink
          key={link.label}
          href={link.href}
          className="group w-fit py-0.5 font-body text-body-sm text-neutral-80 transition-colors duration-200 hover:text-pure-white"
        >
          <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
            {link.label}
          </span>
        </SectionLink>
      ))}
    </div>
  );
}
