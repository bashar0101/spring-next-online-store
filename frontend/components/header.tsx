"use client";

import { LayoutDashboard, LogOut, Package, Search, ShoppingBag, User } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { shop } from "@/lib/shop";
import { audienceLabel } from "@/lib/format";
import { useSession } from "./session-provider";

const iconButton = "relative grid size-11 place-items-center rounded-xl transition-colors hover:bg-muted";

export function Header() {
  const { user, cart, logout } = useSession();
  const router = useRouter();
  const count = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 px-4 sm:px-6">
        <Link href="/" className="py-3 text-xl font-semibold tracking-tight">{shop.name}</Link>

        <nav aria-label="Perfumes" className="order-last flex w-full gap-1 overflow-x-auto pb-2 md:order-none md:w-auto md:pb-0">
          <NavLink href="/shop">All</NavLink>
          {Object.entries(audienceLabel).map(([value, label]) => (
            <NavLink key={value} href={`/shop?audience=${value}`}>{label}</NavLink>
          ))}
        </nav>

        <Form action="/shop" role="search" className="relative ml-auto hidden w-full max-w-64 lg:block">
          <Search size={18} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-soft" />
          <input name="search" type="search" aria-label="Search perfumes" placeholder="Search perfume or brand" maxLength={80}
            className="w-full rounded-xl bg-muted py-2.5 pl-10 pr-3 placeholder:text-soft" />
        </Form>

        <div className="ml-auto flex items-center gap-0.5 py-2 lg:ml-0">
          <Link href="/shop" aria-label="Search" className={`${iconButton} lg:hidden`}><Search size={20} aria-hidden /></Link>
          {/* Nothing while loading, so "Log in" does not flash for someone who is logged in */}
          {user === null && (
            <Link href="/login" className="flex min-h-11 items-center gap-2 rounded-xl px-3 font-medium transition-colors hover:bg-muted">
              <User size={20} aria-hidden /> Log in
            </Link>
          )}
          {user && (
            <>
              {user.role === "ADMIN" && (
                <Link href="/admin" aria-label="Admin" title="Admin" className={iconButton}><LayoutDashboard size={20} aria-hidden /></Link>
              )}
              <Link href="/orders" aria-label="My orders" title="My orders" className={iconButton}><Package size={20} aria-hidden /></Link>
              <button
                type="button"
                aria-label="Log out"
                title="Log out"
                className={iconButton}
                onClick={async () => {
                  await logout();
                  router.push("/");
                }}
              >
                <LogOut size={20} aria-hidden />
              </button>
            </>
          )}
          <Link href="/cart" aria-label={`Cart, ${count} items`} title="Cart" className={iconButton}>
            <ShoppingBag size={20} aria-hidden />
            {count > 0 && (
              <span aria-hidden className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-semibold leading-5 text-white">{count}</span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="rounded-lg px-3 py-2 transition-colors hover:bg-muted">{children}</Link>;
}
