import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductById, getProducts } from "@/services/products";
import { PageHeader } from "@/components/layout/PageHeader";
import { Icon } from "@/components/ui/Icon";
import { ProductCard } from "@/components/ui/ProductCard";
import { Reveal } from "@/components/ui/Reveal";
import { RequestPriceButton } from "./RequestPriceButton";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/products/[id]">): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  return product ? { title: product.name, description: product.summary } : {};
}

export default async function ProductPage({ params }: PageProps<"/products/[id]">) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const others = (await getProducts()).filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <>
      <PageHeader
        title={product.name}
        crumbs={[{ label: "Products", href: "/products" }, { label: product.name }]}
        image={product.image}
      />

      <section className="bg-light-surface py-section-xl">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-lg lg:grid-cols-2">
          <Reveal from="left">
            <div className="group relative aspect-[4/3] overflow-hidden rounded-lg shadow-[0_12px_36px_rgba(11,31,58,0.12)]">
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover transition-transform duration-[1.2s] ease-smooth group-hover:scale-105"
              />
            </div>
          </Reveal>

          <Reveal from="right" className="flex flex-col gap-gutter-lg">
            <p className="font-body text-body-lg text-light-on-surface-variant">{product.summary}</p>

            <ul className="flex flex-col gap-gutter-sm">
              {product.highlights.map((point) => (
                <li key={point} className="flex items-center gap-gutter-sm font-body text-body-md text-deep-navy">
                  <Icon name="check_circle" filled className="text-warm-gold" />
                  {point}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-gutter-md">
              <RequestPriceButton productName={product.name} />
              <Link
                href="/products"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-3.5 font-label text-label-lg text-deep-navy hover:text-secondary-40"
              >
                <Icon name="arrow_back" />
                All products
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-light-surface-container-low py-section-xl">
        <div className="mx-auto max-w-7xl px-gutter-lg">
          <h2 className="mb-section-sm font-headline text-headline-md text-deep-navy">You might also need</h2>
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p, i) => (
              <Reveal key={p.id} delay={i * 110}>
                <ProductCard product={p} className="h-full" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
