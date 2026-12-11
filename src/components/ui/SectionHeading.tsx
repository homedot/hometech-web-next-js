import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

type SectionHeadingProps = {
  title: string;
  description?: string;
  dark?: boolean;
  className?: string;
  descriptionSize?: "md" | "lg";
};

export function SectionHeading({
  title,
  description,
  dark,
  className,
  descriptionSize = "lg",
}: SectionHeadingProps) {
  return (
    <Reveal className={className}>
      <h2
        className={cn(
          "mb-gutter-sm font-headline text-headline-lg-mobile md:text-headline-lg",
          dark ? "text-pure-white" : "text-deep-navy",
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "font-body text-pretty",
            descriptionSize === "lg" ? "text-body-lg" : "text-body-md",
            dark ? "text-neutral-90" : "text-light-on-surface-variant",
          )}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}
