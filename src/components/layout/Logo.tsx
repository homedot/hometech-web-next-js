import Image from "next/image";
import { cn } from "@/lib/utils";
import logo from "../../../public/images/logo.png";

type LogoProps = {
  /** "light" = white logo for dark backgrounds */
  tone?: "light" | "dark";
  className?: string;
  priority?: boolean;
};

// logo.png is navy on transparent; for dark backgrounds we just flip it to white.
export function Logo({ tone = "dark", className, priority }: LogoProps) {
  return (
    <Image
      src={logo}
      alt="HCS Hometech Construction Solutions"
      priority={priority}
      className={cn(
        "h-7 w-auto object-contain",
        tone === "light" && "brightness-0 invert",
        className,
      )}
    />
  );
}
