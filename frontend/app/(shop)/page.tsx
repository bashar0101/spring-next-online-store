import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Bottle, bottleLook } from "@/components/bottle";
import { ProductGrid, ProductGridSkeleton } from "@/components/product-card";
import { getProducts } from "@/lib/products";

const audiences = [
  { href: "/shop?audience=WOMEN", title: "For women", text: "Rose, tuberose, orange blossom", bottle: "Desert Rose" },
  { href: "/shop?audience=MEN", title: "For men", text: "Cedar, vetiver, citrus", bottle: "Cedar Line" },
  { href: "/shop?audience=UNISEX", title: "Unisex", text: "Amber, fig, incense", bottle: "Grey Incense" },
];

export default function Home() {
  return (
    <div className="space-y-14">
      <section className="hero-light relative overflow-hidden rounded-3xl text-white">
        <div className="relative z-10 max-w-xl px-6 pb-52 pt-12 sm:px-12 lg:py-24">
          <h1 className="text-4xl font-semibold leading-[1.05] sm:text-6xl">Perfume that stays with you</h1>
          <p className="mt-5 max-w-md text-lg text-white/80">Choose by notes, strength and size. We bring it to your door and you pay in cash.</p>
          <Link href="/shop" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 font-semibold text-ink transition-colors hover:bg-gold">
            See all perfumes <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <div aria-hidden className="absolute bottom-0 right-2 flex items-end sm:right-8 lg:bottom-6">
          <Bottle name="Salt & Neroli" className="-mr-6 h-36 w-auto lg:h-60 lg:max-xl:hidden" /> {/* no room next to the text on medium screens */}
          <Bottle name="Amber Night" className="relative z-10 h-48 w-auto lg:h-80" />
          <Bottle name="Plum Velvet" className="-ml-6 h-36 w-auto lg:h-60" />
        </div>
      </section>

      <ul className="grid gap-3 sm:grid-cols-3 sm:gap-5">
        {audiences.map(({ href, title, text, bottle }) => (
          <li key={href}>
            <Link href={href} className="group flex items-center justify-between overflow-hidden rounded-2xl pl-6" style={{ background: bottleLook(bottle).tint.back }}>
              <span>
                <span className="block text-xl font-semibold group-hover:underline underline-offset-4">{title}</span>
                <span className="text-soft">{text}</span>
              </span>
              <Bottle name={bottle} className="-mb-4 mt-4 h-32 w-auto shrink-0" />
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="new">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 id="new" className="text-2xl font-semibold">New in the shop</h2>
          <Link href="/shop" className="font-medium underline underline-offset-4">See all</Link>
        </div>
        <Suspense fallback={<ProductGridSkeleton count={8} />}><NewProducts /></Suspense>
      </section>
    </div>
  );
}

async function NewProducts() {
  const { content } = await getProducts({ size: 8 });
  return content.length > 0 ? <ProductGrid products={content} /> : <p className="py-12 text-center text-soft">The first perfumes are on their way. Come back soon.</p>;
}
