import { cn } from "@/lib/utils";

type IconProps = {
  name: string;
  className?: string;
  filled?: boolean;
};

/** Google Material Symbols (font loaded in the root layout) */
export function Icon({ name, className, filled }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("icon", className)}
      style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
    >
      {name}
    </span>
  );
}
