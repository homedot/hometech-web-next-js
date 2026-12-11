import Link from "next/link";
import { siteConfig } from "@/constants/site";
import { Icon } from "@/components/ui/Icon";
import { socialIcons } from "@/components/ui/SocialLinks";
import { ChatWidget } from "@/components/chat/ChatWidget";

export function FloatingActions() {
  return (
    <div className="fade-up fixed bottom-6 right-6 z-40 flex flex-col items-end gap-gutter-sm [--delay:1400ms]">
      {/* <Link
        href="/#contact"
        className="flex items-center gap-1.5 rounded-full bg-warm-gold px-4 py-2.5 font-label text-label-sm text-deep-navy shadow-lg transition-transform duration-200 hover:scale-105"
      >
        <Icon name="bolt" className="text-body-md" />
        <span>Quick Enquiry</span>
      </Link> */}
      <div className="flex items-center gap-gutter-sm">
        <a
          href={siteConfig.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          title="Chat on WhatsApp"
          className="flex h-12 w-12 animate-pulse-ring-whatsapp items-center justify-center rounded-full bg-[#25D366] text-pure-white shadow-lg transition-transform duration-200 hover:scale-105"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-6 w-6 fill-current"
          >
            {socialIcons.whatsapp}
          </svg>
        </a>
        <a
          href={siteConfig.phoneHref}
          aria-label="Call us"
          title="Call us"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-warm-gold/40 bg-deep-navy text-warm-gold shadow-lg transition-transform duration-200 hover:scale-105"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-5 w-5 fill-current"
          >
            <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2Z" />
          </svg>
        </a>
        <ChatWidget />
      </div>
    </div>
  );
}
