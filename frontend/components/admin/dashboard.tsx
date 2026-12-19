"use client";

import {
  ArrowRight, Banknote, ChartColumn, Clock, Package, PackageCheck, Receipt, ShoppingBag, Sparkles,
  TrendingDown, TrendingUp, TriangleAlert, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProductPhoto } from "@/components/product-photo";
import { useSession } from "@/components/session-provider";
import { Alert, Card, Loading } from "@/components/ui";
import { formatCompactPrice, formatPrice } from "@/lib/format";
import { shop } from "@/lib/shop";
import type { AdminOrder, Dashboard as DashboardData, Page, Period } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { OrdersTable } from "./orders";
import { SalesChart } from "./sales-chart";

const periods: Record<Period, { label: string; current: string; previous: string; before: string }> = {
  TODAY: { label: "Today", current: "Today", previous: "Yesterday", before: "yesterday at this time" },
  WEEK: { label: "7 days", current: "Last 7 days", previous: "7 days before", before: "the 7 days before" },
  MONTH: { label: "30 days", current: "Last 30 days", previous: "30 days before", before: "the 30 days before" },
};

export function Dashboard() {
  const { user } = useSession();
  const [period, setPeriod] = useState<Period>("TODAY");
  const dashboard = useApi<DashboardData>(`/admin/dashboard?period=${period}`);
  const orders = useApi<Page<AdminOrder>>("/admin/orders?size=6");
  const data = dashboard.data ?? dashboard.last; // while the new period loads, the old numbers stay, dimmed
  const shownPeriod: Period = data?.points.length === 24 ? "TODAY" : data?.points.length === 7 ? "WEEK" : "MONTH";

  const now = new Date();
  const hour = Number(new Intl.DateTimeFormat("en", { hour: "numeric", hourCycle: "h23", timeZone: shop.timeZone }).format(now));
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4 py-2">
        <div>
          <h1 className="text-3xl font-semibold">{greeting}, {user?.fullName.split(" ")[0]}</h1>
          <p className="mt-1 text-soft">{new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: shop.timeZone }).format(now)}</p>
        </div>
        <fieldset className="flex rounded-xl border border-line bg-card p-1">
          <legend className="sr-only">Period</legend>
          {(Object.keys(periods) as Period[]).map((value) => (
            <label key={value} className="cursor-pointer rounded-lg px-4 py-1.5 transition-colors hover:bg-muted has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
              <input type="radio" name="period" value={value} checked={period === value} onChange={() => setPeriod(value)} className="sr-only" />
              {periods[value].label}
            </label>
          ))}
        </fieldset>
      </div>

      <Alert>{dashboard.error}</Alert>
      {!data && !dashboard.error && <Loading />}
      {data && (
        <div aria-busy={!dashboard.data} className={`space-y-4 transition-opacity ${dashboard.data ? "" : "opacity-50"}`}>
          <Tiles data={data} before={periods[shownPeriod].before} />
          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="min-w-0 space-y-4">
              <Card className="p-5">
                <CardTitle icon={ChartColumn}>Sales</CardTitle>
                <p className="mb-3 text-4xl font-semibold tracking-tight">{formatPrice(data.current.sales)}</p>
                <SalesChart points={data.points} period={shownPeriod} names={periods[shownPeriod]} />
              </Card>
              <Card>
                <div className="flex items-start justify-between p-5 pb-1">
                  <CardTitle icon={ShoppingBag}>Recent orders</CardTitle>
                  <Link href="/admin/orders" className="py-1 font-medium underline underline-offset-4">All orders</Link>
                </div>
                <Alert>{orders.error}</Alert>
                {orders.data && <OrdersTable orders={orders.data.content} onChanged={() => { orders.reload(); dashboard.reload(); }} />}
              </Card>
            </div>
            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-1">
              <Insight data={data} />
              <NeedsAttention data={data} />
              <BestSellers data={data} periodName={periods[shownPeriod].current} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CardTitle({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <h2 className="mb-3 flex items-center gap-3 text-lg font-semibold">
      <span aria-hidden className="grid size-9 place-items-center rounded-lg bg-muted"><Icon size={18} /></span>{children}
    </h2>
  );
}

function Tiles({ data: { current, previous, lowStock, outOfStock }, before }: { data: DashboardData; before: string }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Tile label="Sales, without delivery" icon={Banknote} value={formatCompactPrice(current.sales)}>
        <Change now={current.sales} then={previous.sales} before={before} />
      </Tile>
      <Tile label="Orders" icon={Receipt} value={current.orders.toLocaleString("en")}>
        <Change now={current.orders} then={previous.orders} before={before} />
      </Tile>
      <Tile label="Average order" icon={ShoppingBag} value={formatCompactPrice(current.averageOrder)}>
        <Change now={current.averageOrder} then={previous.averageOrder} before={before} />
      </Tile>
      <Tile label="Almost sold out" icon={Package} value={String(lowStock)}>
        {outOfStock === 0 ? "Nothing is sold out" : (
          <span className="flex items-center gap-1.5 text-danger"><TriangleAlert size={16} aria-hidden /> {outOfStock} sold out</span>
        )}
      </Tile>
    </ul>
  );
}

function Tile({ label, icon: Icon, value, children }: { label: string; icon: LucideIcon; value: string; children: React.ReactNode }) {
  return (
    <li className="rounded-2xl border border-line bg-card p-5">
      <p className="flex items-center justify-between text-soft">{label} <Icon size={20} aria-hidden className="text-accent" /></p>
      <p className="my-2 text-4xl font-semibold tracking-tight">{value}</p>
      <div className="text-sm text-soft">{children}</div>
    </li>
  );
}

function Change({ now, then, before }: { now: number; then: number; before: string }) {
  if (then === 0) return <>No sales {before}</>; // a percentage of zero does not exist
  const change = ((now - then) / then) * 100;
  if (Math.abs(change) < 0.05) return <>Same as {before}</>;
  const up = change > 0;
  const Icon = up ? TrendingUp : TrendingDown;
  const color = up ? "text-good" : "text-danger";
  return (
    <span className="flex items-start gap-1.5">
      <Icon size={16} aria-hidden className={`mt-0.5 shrink-0 ${color}`} />
      <span><strong className={`font-semibold ${color}`}>{Math.abs(change).toFixed(Math.abs(change) < 10 ? 1 : 0)}% {up ? "more" : "less"}</strong> than {before}</span>
    </span>
  );
}

function Insight({ data: { runningOut } }: { data: DashboardData }) {
  return (
    <section className="insight-light flex min-h-44 flex-col rounded-2xl border border-gold/50 p-5">
      <p className="flex items-center gap-2 text-sm font-medium"><Sparkles size={18} aria-hidden /> Stock forecast</p>
      {runningOut ? (
        <>
          <p className="mb-2 mt-auto pt-6 text-2xl font-semibold leading-tight tracking-tight">
            {runningOut.name} is gone {runningOut.daysLeft === 0 ? "today" : runningOut.daysLeft === 1 ? "by tomorrow" : `in about ${runningOut.daysLeft} days`}
          </p>
          <p className="text-sm">
            {runningOut.stock} left, at the speed of the last 30 days.{" "}
            <Link href={`/admin/products/${runningOut.id}`} className="font-medium underline underline-offset-4">Change stock</Link>
          </p>
        </>
      ) : <p className="mt-auto text-xl font-semibold">No perfume is expected to run out in the next 30 days.</p>}
    </section>
  );
}

function NeedsAttention({ data }: { data: DashboardData }) {
  const items = [
    { count: data.ordersToConfirm, noun: "order", text: "to confirm", href: "/admin/orders?status=PENDING", icon: Clock, color: "bg-warn-soft text-warn" },
    { count: data.ordersToShip, noun: "order", text: "to ship", href: "/admin/orders?status=CONFIRMED", icon: PackageCheck, color: "bg-accent-soft text-accent" },
    { count: data.outOfStock, noun: "perfume", text: "sold out", href: "/admin/products?stock=OUT", icon: TriangleAlert, color: "bg-danger-soft text-danger" },
    { count: data.lowStock, noun: "perfume", text: "almost sold out", href: "/admin/products?stock=LOW", icon: Package, color: "bg-info-soft text-info" },
  ].filter((item) => item.count > 0);

  return (
    <Card className="p-5">
      <CardTitle icon={TriangleAlert}>Needs attention</CardTitle>
      {items.length === 0 && <p className="text-soft">All done. Nothing is waiting for you.</p>}
      <ul className="-mx-2">
        {items.map(({ count, noun, text, href, icon: Icon, color }) => (
          <li key={href}>
            <Link href={href} className="flex min-h-12 items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-muted">
              <span aria-hidden className={`grid size-9 place-items-center rounded-lg ${color}`}><Icon size={18} /></span>
              <span className="flex-1"><strong className="font-semibold">{count}</strong> {noun}{count !== 1 && "s"} {text}</span>
              <ArrowRight size={16} aria-hidden className="text-soft" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function BestSellers({ data: { topProducts }, periodName }: { data: DashboardData; periodName: string }) {
  const most = topProducts[0]?.quantity ?? 1;
  return (
    <Card className="p-5">
      <CardTitle icon={Package}>Best sellers</CardTitle>
      <p className="mb-4 text-sm text-soft">{periodName}, bottles sold</p>
      {topProducts.length === 0 && <p className="text-soft">No sales yet.</p>}
      <ol className="space-y-4">
        {topProducts.map((product) => (
          <li key={product.id} className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-x-3">
            <span className="relative row-span-2 size-11 overflow-hidden rounded-lg"><ProductPhoto url={product.imageUrl} name={product.name} sizes="44px" /></span>
            <span className="flex justify-between gap-3">
              <Link href={`/admin/products/${product.id}`} className="truncate hover:underline">
                {product.name}{product.sizeMl && <span className="text-soft">, {product.sizeMl} ml</span>}
              </Link>
              <strong className="font-semibold tabular-nums">{product.quantity}</strong>
            </span>
            <span aria-hidden className="mt-1.5 h-1.5 rounded-full bg-accent-soft">
              <span className="block h-full rounded-full bg-accent" style={{ width: `${(product.quantity / most) * 100}%` }} />
            </span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
