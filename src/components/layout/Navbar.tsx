"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { mainNav } from "@/constants/site";
import { useScrolled } from "@/hooks/useScrolled";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SectionLink } from "@/components/ui/SectionLink";
import { Logo } from "./Logo";

// Home-page sections the scroll spy watches; page links like /about have no section
const sectionIds = mainNav.map((link) => link.href.split("#")[1]).filter(Boolean);

export function Navbar() {
  const pathname = usePathname();
  const scrolled = useScrolled(80);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState("home");

  const isHome = pathname === "/";
  const solid = scrolled || menuOpen;

  // Scroll spy — highlight whichever section is in the middle of the screen
  useEffect(() => {
    if (!isHome) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isHome]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  const isActive = (href: string) => {
    // Page links (/about, /careers) light up on their own page
    if (!href.includes("#")) return pathname === href || pathname.startsWith(`${href}/`);
    if (!isHome) return href === "/#products" && pathname.startsWith("/products");
    return href.endsWith(`#${activeId}`);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-surface",
        solid
          ? "border-b border-light-outline-variant bg-pure-white/90 shadow-sm backdrop-blur-md"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <nav
        aria-label="Primary navigation"
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between gap-gutter-lg px-gutter-lg transition-[padding] duration-300",
          scrolled ? "py-3" : "py-gutter-md",
        )}
      >
        <SectionLink
          href="/#home"
          className="relative flex shrink-0 items-center"
          onClick={() => setMenuOpen(false)}
        >
          <Logo
            tone="light"
            priority
            className={cn(
              "transition-opacity duration-300",
              solid && "opacity-0",
            )}
          />
          <Logo
            tone="dark"
            className={cn(
              "absolute left-0 transition-opacity duration-300",
              !solid && "opacity-0",
            )}
          />
        </SectionLink>

        <ul className="hidden items-center gap-gutter-md lg:flex xl:gap-gutter-lg">
          {mainNav.map((link) => {
            const active = isActive(link.href);
            return (
              <li key={link.href}>
                <SectionLink
                  href={link.href}
                  className={cn(
                    "group relative whitespace-nowrap py-1 font-label text-label-md transition-colors duration-200",
                    active
                      ? "text-warm-gold"
                      : solid
                        ? "text-deep-navy"
                        : "text-pure-white",
                    "hover:text-warm-gold",
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      "absolute -bottom-0.5 left-0 h-0.5 w-full origin-left rounded-full bg-warm-gold transition-transform duration-300 ease-smooth",
                      active
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100",
                    )}
                  />
                </SectionLink>
              </li>
            );
          })}
        </ul>

        <div className="flex shrink-0 items-center gap-gutter-sm">
          <div className="hidden sm:block">
            <ButtonLink href="/#contact" size="md">
              Get a Quote
            </ButtonLink>
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full transition-colors lg:hidden",
              solid
                ? "text-deep-navy hover:bg-light-surface-container"
                : "text-pure-white hover:bg-pure-white/10",
            )}
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        className={cn(
          "grid overflow-hidden transition-[grid-template-rows] duration-500 ease-smooth lg:hidden",
          menuOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <ul className="min-h-0 px-gutter-lg">
          {mainNav.map((link, i) => (
            <li
              key={link.href}
              className={cn(
                "border-b border-light-outline-variant transition-all duration-500 ease-smooth",
                menuOpen
                  ? "translate-x-0 opacity-100"
                  : "-translate-x-4 opacity-0",
              )}
              style={{ transitionDelay: menuOpen ? `${80 + i * 40}ms` : "0ms" }}
            >
              <SectionLink
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "flex items-center justify-between py-gutter-md font-label text-label-lg",
                  isActive(link.href) ? "text-secondary-40" : "text-deep-navy",
                )}
              >
                {link.label}
                <Icon
                  name="arrow_forward"
                  className="text-body-md opacity-40"
                />
              </SectionLink>
            </li>
          ))}
          <li className="py-gutter-lg sm:hidden">
            <ButtonLink
              href="/#contact"
              className="w-full"
              onClick={() => setMenuOpen(false)}
            >
              Get a Quote
            </ButtonLink>
          </li>
        </ul>
      </div>


    </header>
  );
}
