import "server-only";

import type { Audience, Page, Product, ProductSize } from "./types";

// Server Components run on the Next.js server, so they call Spring Boot directly, without the /api rewrite.
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8080";

export const sortOptions = {
  newest: { label: "Newest", api: "createdAt,desc" },
  cheapest: { label: "Price, low to high", api: "price,asc" },
  expensive: { label: "Price, high to low", api: "price,desc" },
} as const;

export type Sort = keyof typeof sortOptions;

type Filter = { search?: string; audience?: Audience; sort?: Sort; page?: number; size?: number };

// Not cached on purpose: "in stock" and the price must be true right now.
export async function getProducts({ search, audience, sort = "newest", page = 1, size = 12 }: Filter): Promise<Page<Product>> {
  const query = new URLSearchParams({ sort: sortOptions[sort].api, page: String(page - 1), size: String(size) }); // API pages start at 0
  if (search) query.set("search", search);
  if (audience) query.set("audience", audience);
  return load(`/api/products?${query}`);
}

export async function getProduct(id: string): Promise<Product | null> {
  if (!/^\d{1,18}$/.test(id)) return null; // also stops "/products/..%2Fadmin" from reaching another URL
  return load<Product | null>(`/api/products/${id}`, null);
}

export const getSizes = (id: number) => load<ProductSize[]>(`/api/products/${id}/sizes`, []);

async function load<T>(path: string, notFound?: T): Promise<T> {
  const response = await fetch(BACKEND_URL + path);
  if (response.status === 404 && notFound !== undefined) return notFound;
  if (!response.ok) throw new Error(`The API answered ${response.status} for ${path}`);
  return response.json();
}
