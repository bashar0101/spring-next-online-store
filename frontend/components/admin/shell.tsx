"use client";

import { LayoutDashboard, LogOut, Menu, Package, Plus, Search, ShoppingBag, Store, Truck, Users, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useId } from "react";
import { useSession } from "@/components/session-provider";
import { ButtonLink } from "@/components/ui";
import { shop } from "@/lib/shop";
import { CountsProvider, useCounts } from "./counts";

type Item = { href: string; label: string; icon: LucideIcon; count?: number };

export function AdminShell({ children }: { children: React.ReactNode }) {
  const menuId = useId();
  const closeMenu = () => document.getElementById(menuId)?.hidePopover();

  return (
    <CountsProvider>
      <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
        <aside className="sticky top-0 hidden h-dvh border-r border-line bg-muted/60 lg:block"><Sidebar /></aside>
        {/* Phones: the same menu as a popover. The browser handles Escape and clicks outside. */}
        <div id={menuId} popover="auto" className="m-0 h-dvh max-h-none w-72 border-r border-line bg-page backdrop:bg-ink/40">
          <button type="button" aria-label="Close menu" onClick={closeMenu} className="absolute right-3 top-4 grid size-11 place-items-center"><X aria-hidden /></button>
          <Sidebar onNavigate={closeMenu} />
        </div>
        <div className="min-w-0">
          <TopBar menuId={menuId} />
          <main className="mx-auto max-w-[88rem] px-4 pb-12 sm:px-6">{children}</main>
        </div>
      </div>
    </CountsProvider>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pendingOrders, lowStock } = useCounts();
  const { user, logout } = useSession();
  const router = useRouter();

  const groups: { title: string; items: Item[] }[] = [
    { title: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }] },
    { title: "Sell", items: [
      { href: "/admin/orders", label: "Orders", icon: ShoppingBag, count: pendingOrders },
      { href: "/admin/customers", label: "Customers", icon: Users },
    ] },
    { title: "Catalog", items: [
      { href: "/admin/products", label: "Products", icon: Package, count: lowStock },
      { href: "/admin/shipping", label: "Delivery prices", icon: Truck },
    ] },
  ];

  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto p-4">
      <Link href="/admin" onClick={onNavigate} className="flex items-center gap-3 px-2 pt-2 text-xl font-semibold tracking-tight">
        <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-ink text-base text-white">{shop.name.charAt(0)}</span>
        {shop.name}
      </Link>
      <nav aria-label="Admin" className="space-y-5">
        {groups.map(({ title, items }) => (
          <div key={title}>
            <p className="mb-1.5 px-3 text-sm text-soft">{title}</p>
            <ul className="space-y-0.5">
              {items.map((item) => <li key={item.href}><SidebarLink {...item} onClick={onNavigate} /></li>)}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-auto space-y-0.5 border-t border-line pt-4">
        <SidebarLink href="/" label="Open the shop" icon={Store} onClick={onNavigate} />
        <button
          type="button"
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 hover:bg-card"
          onClick={async () => {
            await logout();
            router.push("/");
          }}
        >
          <LogOut size={18} aria-hidden /> Log out
        </button>
        <p className="truncate px-3 pt-2 text-sm text-soft">{user?.email}</p>
      </div>
    </div>
  );
}

function SidebarLink({ href, label, icon: Icon, count = 0, onClick }: Item & { onClick?: () => void }) {
  const pathname = usePathname();
  const active = href === "/admin" ? pathname === href : href !== "/" && pathname.startsWith(href);
  return (
    <Link href={href} onClick={onClick} aria-current={active ? "page" : undefined}
      className={`flex min-h-11 items-center gap-3 rounded-xl px-3 transition-colors ${active ? "border border-line bg-card font-medium shadow-sm" : "border border-transparent hover:bg-card"}`}>
      <Icon size={18} aria-hidden /> {label}
      {count > 0 && (
        <span className="ml-auto rounded-full bg-ink px-2 text-sm font-medium leading-6 text-white">
          {count}<span className="sr-only">{href.endsWith("orders") ? " to confirm" : " almost sold out"}</span>
        </span>
      )}
    </Link>
  );
}

function TopBar({ menuId }: { menuId: string }) {
  const router = useRouter();
  return (
    <div className="mx-auto flex max-w-[88rem] items-center gap-3 px-4 py-4 sm:px-6">
      <button type="button" popoverTarget={menuId} aria-label="Open menu" className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-card lg:hidden"><Menu size={20} aria-hidden /></button>
      <form
        role="search"
        className="relative w-full max-w-md"
        onSubmit={(event) => {
          event.preventDefault();
          const search = String(new FormData(event.currentTarget).get("search")).trim();
          event.currentTarget.reset();
          router.push(`/admin/orders?${new URLSearchParams({ search })}`);
        }}
      >
        <Search size={18} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-soft" />
        <input name="search" type="search" aria-label="Find an order" placeholder="Find an order by number, name or email" required
          className="w-full rounded-xl border border-line bg-card py-2.5 pl-10 pr-3 placeholder:text-soft" />
      </form>
      <ButtonLink href="/admin/products/new" className="ml-auto max-sm:px-3.5"><Plus size={18} aria-hidden /> <span className="max-sm:sr-only">Add perfume</span></ButtonLink>
    </div>
  );
}
