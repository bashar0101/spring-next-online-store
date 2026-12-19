"use client";

import { Eye, EyeOff, Pencil } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Pager } from "@/components/pager";
import { ProductPhoto } from "@/components/product-photo";
import { Alert, Button, ButtonLink, Card, Loading, PageTitle, Pill } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { audienceLabel, formatPrice, perfumeDetails } from "@/lib/format";
import type { AdminProduct, Page } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { useQuery } from "@/lib/use-query";
import { useCounts } from "./counts";
import { FilterSelect, SearchBox, td, th } from "./filters";

const LOW_STOCK = 5; // same as Product.LOW_STOCK in the backend

export function AdminProducts() {
  const query = useQuery();
  const search = query.get("search");
  const stock = query.get("stock");
  const params = new URLSearchParams({ page: String(query.page), search, ...(stock && { stock }) });
  const { data, error, reload } = useApi<Page<AdminProduct>>(`/admin/products?${params}`);
  const { reloadCounts } = useCounts();
  const [actionError, setActionError] = useState<string>();

  async function toggle(product: AdminProduct) {
    setActionError(undefined);
    try {
      if (product.active) await api(`/admin/products/${product.id}`, { method: "DELETE" });
      else await api(`/admin/products/${product.id}/activate`, { method: "PUT" });
      reload();
      reloadCounts();
    } catch (e) {
      setActionError(errorMessage(e));
    }
  }

  return (
    <>
      <PageTitle>Perfumes</PageTitle>
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox value={search} label="Name or brand" onSearch={(value) => query.set("search", value)} />
        <FilterSelect value={stock} label="Stock" options={{ "": "Any stock", LOW: "Almost sold out", OUT: "Sold out" }} onChange={(value) => query.set("stock", value)} />
      </div>
      <Alert>{error ?? actionError}</Alert>
      {!data && !error && <Loading />}
      {data?.totalElements === 0 && (
        <Card className="space-y-6 p-12 text-center">
          <p className="text-soft">{search || stock ? "Nothing matches these filters." : "No perfumes yet."}</p>
          {!search && !stock && <ButtonLink href="/admin/products/new">Add your first perfume</ButtonLink>}
        </Card>
      )}
      {data && data.totalElements > 0 && (
        <Card className="relative overflow-x-auto">
          <table className="w-full min-w-3xl">
            <thead className="border-b border-line bg-muted/50 text-sm">
              <tr>
                <th className={th}>Perfume</th><th className={th}>For</th><th className={th}>Stock</th><th className={th}>In the shop</th>
                <th className={`${th} text-right`}>Price</th><th className={th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>{data.content.map((product) => <ProductRow key={product.id} product={product} onToggle={() => toggle(product)} />)}</tbody>
          </table>
        </Card>
      )}
      {data && <Pager page={data.page} totalPages={data.totalPages} onChange={(page) => query.set("page", page ? String(page) : "")} />}
    </>
  );
}

function ProductRow({ product, onToggle }: { product: AdminProduct; onToggle: () => void }) {
  const stockKind = product.stock === 0 ? "danger" : product.stock <= LOW_STOCK ? "warn" : "good";
  return (
    <tr className="border-b border-line last:border-0 hover:bg-muted/40">
      <td className={td}>
        <span className="flex items-center gap-4">
          <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted"><ProductPhoto url={product.images[0]?.url} name={product.name} sizes="48px" /></span>
          <span>
            <Link href={`/admin/products/${product.id}`} className="font-medium hover:underline">{product.name}</Link>
            <span className="block text-sm text-soft">{[product.brand, perfumeDetails(product)].filter(Boolean).join(", ")}</span>
          </span>
        </span>
      </td>
      <td className={td}>{product.audience ? audienceLabel[product.audience] : "–"}</td>
      <td className={td}><Pill kind={stockKind}>{product.stock === 0 ? "Sold out" : `${product.stock} left`}</Pill></td>
      <td className={td}>{product.active ? "Visible" : <span className="text-soft">Hidden</span>}</td>
      <td className={`${td} text-right font-semibold tabular-nums`}>{formatPrice(product.price)}</td>
      <td className={td}>
        <span className="flex justify-end gap-2">
          <ButtonLink variant="secondary" href={`/admin/products/${product.id}`} aria-label={`Edit ${product.name}`} className="px-3"><Pencil size={16} aria-hidden /> Edit</ButtonLink>
          <Button variant="secondary" onClick={onToggle} aria-label={`${product.active ? "Hide" : "Show"} ${product.name}`} className="w-24 px-3">
            {product.active ? <><EyeOff size={16} aria-hidden /> Hide</> : <><Eye size={16} aria-hidden /> Show</>}
          </Button>
        </span>
      </td>
    </tr>
  );
}
