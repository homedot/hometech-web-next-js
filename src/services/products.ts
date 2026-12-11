import { products } from "@/constants/content";
import type { Product } from "@/types";

// Static for now. When the catalogue moves to a CMS/API, only this file changes.

export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getProductById(id: string): Promise<Product | undefined> {
  return products.find((p) => p.id === id);
}
