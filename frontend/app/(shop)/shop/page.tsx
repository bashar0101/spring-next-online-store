import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductGrid, ProductGridSkeleton } from "@/components/product-card";
import { ShopFilters } from "@/components/shop-filters";
import { ButtonLink, PageTitle } from "@/components/ui";
import { audienceLabel } from "@/lib/format";
import { getProducts, sortOptions, type Sort } from "@/lib/products";
import type { Audience } from "@/lib/types";

export const metadata: Metadata = { title: "Perfumes" };

// The URL is written by people, so unknown values are ignored instead of trusted
async function readFilters(searchParams: PageProps<"/shop">["searchParams"]) {
  const params = await searchParams;
  const text = (name: string) => (typeof params[name] === "string" ? params[name] : "");
  const page = Number(text("page"));
  return {
    search: text("search").trim().slice(0, 80),
    audience: text("audience") in audienceLabel ? (text("audience") as Audience) : undefined,
    sort: Object.hasOwn(sortOptions, text("sort")) ? (text("sort") as Sort) : "newest",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  } as const;
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <>
      <PageTitle>Perfumes</PageTitle>
      <Suspense fallback={<ProductGridSkeleton count={12} />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  const filters = await readFilters(searchParams);
  const products = await getProducts(filters);

  const pageLink = (page: number) => {
    const query = new URLSearchParams({ page: String(page) });
    if (filters.search) query.set("search", filters.search);
    if (filters.audience) query.set("audience", filters.audience);
    if (filters.sort !== "newest") query.set("sort", filters.sort);
    return `/shop?${query}`;
  };

  return (
    <>
      <ShopFilters
        // New filters in the URL = a fresh form with the right values in it
        key={`${filters.search}|${filters.audience}|${filters.sort}`}
        search={filters.search}
        audience={filters.audience ?? ""}
        sort={filters.sort}
        sortOptions={Object.entries(sortOptions).map(([value, { label }]) => ({ value, label }))}
      />
      <p role="status" className="mb-4 text-soft">
        {products.totalElements === 1 ? "1 perfume" : `${products.totalElements} perfumes`}{filters.search && <> for “{filters.search}”</>}
      </p>
      {products.content.length > 0 ? <ProductGrid products={products.content} /> : (
        <div className="py-16 text-center">
          <p className="mb-6 text-lg">Nothing matches. Try another word or remove a filter.</p>
          <Link href="/shop" className="font-medium underline underline-offset-4">Show all perfumes</Link>
        </div>
      )}
      {products.totalPages > 1 && (
        <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-4">
          {filters.page > 1 && <ButtonLink variant="secondary" href={pageLink(filters.page - 1)}>Previous</ButtonLink>}
          <span className="text-soft">Page {filters.page} of {products.totalPages}</span>
          {filters.page < products.totalPages && <ButtonLink variant="secondary" href={pageLink(filters.page + 1)}>Next</ButtonLink>}
        </nav>
      )}
    </>
  );
}
