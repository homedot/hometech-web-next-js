"use client";

import Image from "next/image";
import Link from "next/link";
import { useEnquiry } from "@/context/EnquiryContext";
import { cn } from "@/lib/utils";
import { SectionLink } from "./SectionLink";
import type { Product } from "@/types";

type ProductCardProps = {
  product: Product;
  className?: string;
};

export function ProductCard({ product, className }: ProductCardProps) {
  const { requestPrice } = useEnquiry();

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface shadow-[0_8px_30px_rgba(11,31,58,0.06)] transition-all duration-300 ease-surface hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(11,31,58,0.14)]",
        className,
      )}
    >
      <Link href={`/products/${product.id}`} className="relative block h-48 overflow-hidden" draggable={false}>
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="300px"
          draggable={false}
          className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-110"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-deep-navy/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <span className="absolute bottom-3 left-3 translate-y-3 font-label text-label-sm text-pure-white opacity-0 transition-all duration-500 ease-smooth group-hover:translate-y-0 group-hover:opacity-100">
          View details →
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-gutter-md p-gutter-lg">
        <h3 className="font-headline text-title-lg text-deep-navy">{product.name}</h3>
        <SectionLink
          href="/#contact"
          draggable={false}
          onClick={() => requestPrice(product.name)}
          className="w-full rounded border border-deep-navy px-gutter-md py-2.5 text-center font-label text-label-md text-deep-navy transition-colors duration-200 hover:bg-deep-navy hover:text-pure-white active:scale-[0.98]"
        >
          Request Price
        </SectionLink>
      </div>
    </article>
  );
}
