import { Banknote, Truck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { audienceLabel } from "@/lib/format";
import { shop } from "@/lib/shop";
import { Header } from "./header";

export function ShopShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <Suspense>{children}</Suspense>
      </main>
      <footer className="mt-12 border-t border-line bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-x-12 gap-y-8 px-4 py-10 sm:px-6">
          <div className="space-y-3 text-soft">
            <p className="text-lg font-semibold text-ink">{shop.name}</p>
            <p className="flex items-center gap-2"><Banknote size={18} aria-hidden /> You pay in cash when it arrives</p>
            <p className="flex items-center gap-2"><Truck size={18} aria-hidden /> Delivery price shown before you order</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-3">
            {Object.entries(audienceLabel).map(([value, label]) => (
              <Link key={value} href={`/shop?audience=${value}`} className="hover:underline underline-offset-4">{label}</Link>
            ))}
            <Link href="/shop" className="hover:underline underline-offset-4">All perfumes</Link>
            <Link href="/orders" className="hover:underline underline-offset-4">My orders</Link>
            <Link href="/cart" className="hover:underline underline-offset-4">Cart</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
