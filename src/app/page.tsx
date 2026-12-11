import { getProducts } from "@/services/products";
import { Contact } from "@/components/sections/Contact";
import { DigitalSolutions } from "@/components/sections/DigitalSolutions";
import { Hero } from "@/components/sections/Hero";
import { HowWeWork } from "@/components/sections/HowWeWork";
import { Partnerships } from "@/components/sections/Partnerships";
import { ProductsCarousel } from "@/components/sections/ProductsCarousel";
import { RealEstate } from "@/components/sections/RealEstate";
import { Services } from "@/components/sections/Services";
import { Testimonials } from "@/components/sections/Testimonials";
import { TrustBar } from "@/components/sections/TrustBar";
import { Videos } from "@/components/sections/Videos";

export default async function HomePage() {
  const products = await getProducts();

  return (
    <>
      <Hero />
      <TrustBar />
      <Services />
      <ProductsCarousel products={products} />
      <Partnerships />
      <RealEstate />
      <DigitalSolutions />
      <HowWeWork />
      <Videos />
      <Testimonials />
      <Contact />
    </>
  );
}
