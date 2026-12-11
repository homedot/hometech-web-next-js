import { footerLinks } from "@/constants/site";
import { cn } from "@/lib/utils";

export type SocialIcon = "youtube" | "instagram" | "facebook" | "whatsapp";

export const socialIcons: Record<SocialIcon, React.ReactNode> = {
  youtube: (
    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
  ),
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.3" />
      <circle cx="17.6" cy="6.4" r="0.6" fill="currentColor" stroke="none" />
    </g>
  ),
  facebook: <path d="M14 8h3V4h-3c-2.76 0-5 2.24-5 5v2H7v4h2v9h4v-9h3l1-4h-4V9c0-.55.45-1 1-1Z" />,
  whatsapp: (
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Zm-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88Zm8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9a11.82 11.82 0 0 0-3.48-8.41Z" />
  ),
};

// Hover colour per network
const brandHover: Record<SocialIcon, string> = {
  youtube: "hover:bg-[#FF0000] hover:border-[#FF0000]",
  instagram:
    "hover:border-transparent hover:bg-[linear-gradient(45deg,#F58529,#DD2A7B_50%,#8134AF)]",
  facebook: "hover:bg-[#1877F2] hover:border-[#1877F2]",
  whatsapp: "hover:bg-[#25D366] hover:border-[#25D366]",
};

type SocialLinksProps = {
  /** "dark" = on a navy background (footer), "light" = on a light card */
  tone?: "dark" | "light";
  size?: "sm" | "md";
  className?: string;
};

export function SocialLinks({ tone = "dark", size = "sm", className }: SocialLinksProps) {
  return (
    <ul className={cn("flex items-center gap-gutter-sm", className)}>
      {footerLinks.social.map((s) => (
        <li key={s.label}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${s.label} — opens in a new tab`}
            title={s.label}
            className={cn(
              "flex items-center justify-center rounded-full border transition-all duration-300 hover:-translate-y-1 hover:text-pure-white hover:shadow-lg active:scale-90",
              size === "sm" ? "h-9 w-9" : "h-11 w-11",
              tone === "dark"
                ? "border-primary-30 text-neutral-80"
                : "border-light-outline-variant bg-light-surface text-deep-navy",
              brandHover[s.icon],
            )}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={cn("fill-current", size === "sm" ? "h-4 w-4" : "h-5 w-5")}
            >
              {socialIcons[s.icon]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
