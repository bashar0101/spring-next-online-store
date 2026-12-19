import Link from "next/link";
import { formatPrice, perfumeDetails } from "@/lib/format";
import type { Product } from "@/lib/types";
import { ProductPhoto } from "./product-photo";
import { Pill } from "./ui";

export function ProductCard({ product, eager }: { product: Product; eager?: boolean }) {
  return (
    <Link href={`/products/${product.id}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card transition-shadow hover:shadow-lg hover:shadow-ink/5">
      <div className="relative aspect-square overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-300 group-hover:scale-[1.04]">
          <ProductPhoto url={product.images[0]?.url} name={product.name} sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" eager={eager} />
        </div>
        {!product.inStock && <span className="absolute left-3 top-3"><Pill>Sold out</Pill></span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        {product.brand && <p className="text-sm text-soft">{product.brand}</p>}
        <h3 className="font-semibold leading-snug">{product.name}</h3>
        <p className="mb-3 mt-1 text-sm text-soft">{perfumeDetails(product)}</p>
        <p className={`mt-auto text-lg font-semibold ${product.inStock ? "" : "text-soft"}`}>{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product, index) => <li key={product.id}><ProductCard product={product} eager={index < 4} /></li>)}
    </ul>
  );
}

export function ProductGridSkeleton({ count }: { count: number }) {
  return (
    <ul aria-label="Loading perfumes" className="grid animate-pulse grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="overflow-hidden rounded-2xl border border-line bg-card">
          <div className="aspect-square bg-muted" />
          <div className="h-36 p-4"><div className="h-4 w-2/3 rounded bg-muted" /></div>
        </li>
      ))}
    </ul>
  );
}
