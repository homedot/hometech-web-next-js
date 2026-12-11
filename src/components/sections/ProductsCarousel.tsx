"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDragScroll } from "@/hooks/useDragScroll";
import type { Product } from "@/types";
import { Icon } from "@/components/ui/Icon";
import { ProductCard } from "@/components/ui/ProductCard";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const CARD_STEP = 324; // card width (300) + gap (24)

export function ProductsCarousel({ products }: { products: Product[] }) {
  const trackRef = useDragScroll<HTMLDivElement>();
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      setEdges({ start: track.scrollLeft <= 4, end: track.scrollLeft >= max - 4 });
    };

    update();
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [trackRef]);

  const scroll = (dir: 1 | -1) => trackRef.current?.scrollBy({ left: dir * CARD_STEP, behavior: "smooth" });

  const arrowClass =
    "flex h-11 w-11 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface text-deep-navy transition-all duration-200 hover:border-warm-gold hover:bg-warm-gold active:scale-90 disabled:pointer-events-none disabled:opacity-40";

  return (
    <section id="products" className="overflow-hidden bg-light-surface-container-low py-section-xl">
      <div className="mx-auto max-w-7xl px-gutter-lg">
        <div className="mb-section-sm flex flex-col justify-between gap-gutter-md md:flex-row md:items-end">
          <SectionHeading
            title="Products & Trading"
            description="Wholesale project supply for builders, developers, and contractors."
          />
          <Reveal delay={150} className="flex items-center gap-gutter-sm">
            <Link
              href="/products"
              className="mr-gutter-sm font-label text-label-md text-deep-navy underline-offset-4 hover:text-secondary-40 hover:underline"
            >
              View all
            </Link>
            <button type="button" aria-label="Scroll products left" onClick={() => scroll(-1)} disabled={edges.start} className={arrowClass}>
              <Icon name="chevron_left" />
            </button>
            <button type="button" aria-label="Scroll products right" onClick={() => scroll(1)} disabled={edges.end} className={arrowClass}>
              <Icon name="chevron_right" />
            </button>
          </Reveal>
        </div>

        <div
          ref={trackRef}
          className="no-scrollbar flex cursor-grab gap-gutter-lg overflow-x-auto scroll-smooth pb-gutter-sm select-none"
        >
          {products.map((product, i) => (
            <Reveal key={product.id} from="right" delay={i * 90} className="shrink-0">
              <ProductCard product={product} className="h-full w-[300px]" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
