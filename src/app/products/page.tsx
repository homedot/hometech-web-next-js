import type { Metadata } from "next";
import { getProducts } from "@/services/products";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProductCard } from "@/components/ui/ProductCard";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Products & Trading",
  description: "Wholesale project supply for builders, developers, and contractors.",
};

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <>
      <PageHeader
        title="Products & Trading"
        description="Wholesale project supply for builders, developers, and contractors — sourced, scheduled and delivered to site."
        crumbs={[{ label: "Products" }]}
      />

      <section className="bg-light-surface-container-low py-section-xl">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-lg px-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, i) => (
            <Reveal key={product.id} delay={(i % 3) * 110}>
              <ProductCard product={product} className="h-full" />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
