import { Banknote, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCart } from "@/components/add-to-cart";
import { ProductGallery } from "@/components/product-gallery";
import { Loading, Pill } from "@/components/ui";
import { audienceLabel, concentrationLabel, formatPrice } from "@/lib/format";
import { getProduct, getSizes } from "@/lib/products";
import type { Product, ProductSize } from "@/lib/types";

type Props = PageProps<"/products/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).id);
  if (!product) return { title: "Not found" };
  return { title: [product.brand, product.name].filter(Boolean).join(" "), description: product.description?.slice(0, 160) };
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({ params }: Pick<Props, "params">) {
  const product = await getProduct((await params).id);
  if (!product) notFound();
  const sizes = await getSizes(product.id);

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-14">
      <ProductGallery images={product.images} name={product.name} />
      <div className="md:py-4">
        {product.brand && <Link href={`/shop?search=${encodeURIComponent(product.brand)}`} className="text-soft hover:underline underline-offset-4">{product.brand}</Link>}
        <h1 className="mt-1 text-4xl font-semibold sm:text-5xl">{product.name}</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          {product.concentration && <Pill kind="accent">{concentrationLabel[product.concentration]}</Pill>}
          {product.audience && <Pill>{audienceLabel[product.audience]}</Pill>}
        </div>
        <p className="my-6 text-3xl font-semibold">{formatPrice(product.price)}</p>

        {sizes.length > 0 && <Sizes sizes={sizes} current={product.id} />}
        <AddToCart productId={product.id} inStock={product.inStock} />

        <ul className="my-8 space-y-2 border-y border-line py-5 text-soft">
          <li className="flex items-center gap-3"><Banknote size={20} aria-hidden /> Pay in cash when it arrives</li>
          <li className="flex items-center gap-3"><Truck size={20} aria-hidden /> You see the delivery price for your city before you order</li>
        </ul>
        {product.description && <p className="max-w-prose whitespace-pre-line text-lg leading-relaxed">{product.description}</p>}
        <Notes product={product} />
      </div>
    </div>
  );
}

// Every size is its own product, so choosing one is simply a link
function Sizes({ sizes, current }: { sizes: ProductSize[]; current: number }) {
  return (
    <nav aria-labelledby="size" className="mb-6">
      <p id="size" className="mb-2 font-medium">Size</p>
      <ul className="flex flex-wrap gap-2">
        {sizes.map((size) => (
          <li key={size.id}>
            <Link href={`/products/${size.id}`} replace scroll={false} aria-current={size.id === current ? "true" : undefined}
              className={`block min-w-24 rounded-xl border px-4 py-2.5 transition-colors ${size.id === current ? "border-ink bg-ink text-white" : "border-line bg-card hover:border-ink"}`}>
              <span className="block font-medium">{size.sizeMl} ml</span>
              <span className={`text-sm ${size.id === current ? "text-white/75" : "text-soft"}`}>{size.inStock ? formatPrice(size.price) : "Sold out"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Notes({ product }: { product: Product }) {
  const notes = [
    { title: "Top", when: "The first minutes", text: product.topNotes },
    { title: "Heart", when: "The next hours", text: product.heartNotes },
    { title: "Base", when: "What stays on your skin", text: product.baseNotes },
  ].filter((note) => note.text);
  if (notes.length === 0) return null;

  return (
    <section aria-labelledby="notes" className="mt-8">
      <h2 id="notes" className="mb-3 text-xl font-semibold">How it smells over time</h2>
      <dl className="divide-y divide-line rounded-2xl border border-line bg-card">
        {notes.map(({ title, when, text }) => (
          <div key={title} className="grid gap-1 px-5 py-4 sm:grid-cols-[11rem_1fr]">
            <dt><span className="font-medium">{title}</span><span className="block text-sm text-soft">{when}</span></dt>
            <dd className="self-center">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
