import Image from "next/image";
import Link from "next/link";
import { images } from "@/constants/images";
import { Icon } from "@/components/ui/Icon";

type Crumb = { label: string; href?: string };

type PageHeaderProps = {
  title: string;
  description?: string;
  crumbs?: Crumb[];
  image?: string;
};

/** Dark banner used at the top of inner pages so the transparent navbar stays readable. */
export function PageHeader({ title, description, crumbs = [], image = images.siteAerial }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-deep-navy pb-section-md pt-40 text-pure-white">
      <Image src={image} alt="" fill priority sizes="100vw" className="animate-ken-burns object-cover" />
      <div className="absolute inset-0 bg-deep-navy/85" />

      <div className="relative mx-auto max-w-7xl px-gutter-lg">
        <nav aria-label="Breadcrumb" className="fade-up mb-gutter-md">
          <ol className="flex flex-wrap items-center gap-1 font-label text-label-md text-neutral-80">
            <li>
              <Link href="/" className="hover:text-warm-gold">
                Home
              </Link>
            </li>
            {crumbs.map((crumb) => (
              <li key={crumb.label} className="flex items-center gap-1">
                <Icon name="chevron_right" className="text-body-md" />
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-warm-gold">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-warm-gold">{crumb.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <h1 className="fade-up max-w-3xl font-headline text-headline-lg-mobile text-balance md:text-display-lg [--delay:120ms]">
          {title}
        </h1>
        {description && (
          <p className="fade-up mt-gutter-md max-w-2xl font-body text-body-lg text-neutral-90 [--delay:240ms]">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}
