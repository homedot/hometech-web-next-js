import Link from "next/link";
import { siteConfig } from "@/constants/site";
import { Icon } from "@/components/ui/Icon";

export function FloatingActions() {
  return (
    <div className="fade-up fixed bottom-6 right-6 z-40 flex flex-col items-end gap-gutter-sm [--delay:1400ms]">
      <Link
        href="/#contact"
        className="flex items-center gap-1.5 rounded-full bg-warm-gold px-4 py-2.5 font-label text-label-sm text-deep-navy shadow-lg transition-transform duration-200 hover:scale-105"
      >
        <Icon name="bolt" className="text-body-md" />
        {/* <span>Quick Enquiry</span> */}
      </Link>
      <div className="flex gap-gutter-sm">
        <a
          href={siteConfig.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          className="flex h-12 w-12 animate-pulse-ring items-center justify-center rounded-full border border-warm-gold/40 bg-deep-navy text-warm-gold shadow-lg transition-transform duration-200 hover:scale-105"
        >
          <Icon name="chat" />
        </a>
        <a
          href={siteConfig.phoneHref}
          aria-label="Call"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-pure-white/20 bg-deep-navy text-pure-white shadow-lg transition-transform duration-200 hover:scale-105"
        >
          <Icon name="call" className="text-warm-gold" />
        </a>
      </div>
    </div>
  );
}
