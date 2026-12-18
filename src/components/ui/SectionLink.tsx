"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";

export const SECTION_NAVIGATE_EVENT = "section-navigate";

export type SectionNavigateDetail = { id: string; tab?: string };

type SectionLinkProps = ComponentProps<typeof Link> & {
  href: string;
  /** Optional tab to open inside the target section (e.g. Digital Solutions). */
  tab?: string;
};

/**
 * Link to a "/#section" anchor that always scrolls, even when the URL already
 * has that hash (where a plain Link / anchor does nothing). From other pages
 * it falls back to normal navigation.
 */
export function SectionLink({ href, tab, onClick, ...props }: SectionLinkProps) {
  const pathname = usePathname();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    // Let the browser handle new-tab / modifier clicks
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const [path, id] = href.split("#");
    if (!id || (path || "/") !== pathname) return;

    const target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();
    if (tab) {
      window.dispatchEvent(
        new CustomEvent<SectionNavigateDetail>(SECTION_NAVIGATE_EVENT, { detail: { id, tab } }),
      );
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    if (window.location.hash !== `#${id}`) {
      window.history.pushState(window.history.state, "", `#${id}`);
    }
  };

  return <Link href={href} onClick={handleClick} {...props} />;
}
