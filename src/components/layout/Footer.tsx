import Link from "next/link";
import { footerLinks, siteConfig } from "@/constants/site";
import { Logo } from "./Logo";
import { NewsletterForm } from "./NewsletterForm";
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
              B2B Newsletter
            </h3>
            <NewsletterForm />
            <p className="pt-gutter-sm font-label text-label-sm text-neutral-80">
              Follow us
            </p>
            <SocialLinks />
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-gutter-md pt-gutter-lg sm:flex-row">
          <p className="font-body text-body-sm text-neutral-80">
            © 2026 {siteConfig.name}. B2B Partner Network.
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
        <Link
          key={link.label}
          href={link.href}
          className="w-fit font-body text-body-sm text-neutral-80 transition-all duration-200 hover:translate-x-1 hover:text-pure-white"
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}
