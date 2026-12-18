import { cn } from "@/lib/utils";
import { SectionLink } from "./SectionLink";

type Variant = "primary" | "outline-light" | "outline-dark" | "dark";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    // No hover lift: moving the button pulled it out from under the cursor and dropped clicks near its edge
    "bg-warm-gold text-deep-navy hover:bg-secondary-70 hover:shadow-[0_10px_24px_rgba(201,162,77,0.35)]",
  "outline-light": "border border-pure-white/40 text-pure-white hover:bg-pure-white/10 hover:border-pure-white/70",
  "outline-dark": "border border-deep-navy text-deep-navy hover:bg-deep-navy hover:text-pure-white",
  dark: "bg-deep-navy text-pure-white hover:bg-primary-20",
};

const sizes: Record<Size, string> = {
  md: "px-gutter-lg py-2.5 text-label-md",
  lg: "px-gutter-xl py-3.5 text-label-lg",
};

type ButtonLinkProps = React.ComponentProps<typeof SectionLink> & {
  variant?: Variant;
  size?: Size;
};

export function ButtonLink({ variant = "primary", size = "lg", className, ...props }: ButtonLinkProps) {
  return (
    <SectionLink
      className={cn(
        "group/btn relative inline-flex items-center justify-center gap-gutter-sm overflow-hidden rounded font-label transition-all duration-200 active:scale-[0.97]",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
