"use client";

import { Package } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { use, useState } from "react";
import { formatDate, formatPrice, statusLabel } from "@/lib/format";
import type { Order, OrderStatus, Page } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { Alert, ButtonLink, Card, Loading, PageTitle, StatusPill } from "./ui";
import { Pager } from "./pager";

export function OrderList() {
  const [page, setPage] = useState(0);
  const { data, error } = useApi<Page<Order>>(`/orders?page=${page}`);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Loading />;
  if (data.totalElements === 0) {
    return (
      <Card className="px-6 py-16 text-center">
        <Package size={36} aria-hidden className="mx-auto mb-4 text-soft" />
        <p className="mb-6 text-lg">You have no orders yet.</p>
        <ButtonLink href="/shop">See all perfumes</ButtonLink>
      </Card>
    );
  }
  return (
    <>
      <ul className="space-y-3">
        {data.content.map((order) => (
          <li key={order.id}>
            <Link href={`/orders/${order.id}`} className="grid items-center gap-x-6 gap-y-2 rounded-2xl border border-line bg-card p-5 transition-shadow hover:shadow-lg hover:shadow-ink/5 sm:grid-cols-[1fr_auto_8rem]">
              <span>
                <span className="block font-semibold">Order {order.id}</span>
                <span className="block text-soft">{order.items.map((item) => item.productName).join(" + ")}</span>
                <span className="block text-sm text-soft">{formatDate(order.createdAt)}</span>
              </span>
              <span><StatusPill status={order.status} /></span>
              <span className="text-lg font-semibold tabular-nums sm:text-right">{formatPrice(order.total)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Pager page={data.page} totalPages={data.totalPages} onChange={setPage} />
    </>
  );
}

export function OrderDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const isNew = useSearchParams().has("new");
  const { data: order, error } = useApi<Order>(`/orders/${encodeURIComponent(id)}`);

  if (error) return <Alert>{error}</Alert>;
  if (!order) return <Loading />;
  return (
    <>
      <PageTitle>Order {order.id}</PageTitle>
      <div className="space-y-4">
        {isNew && <Alert kind="success">Thank you! Your order is placed. We will confirm it soon.</Alert>}
        <Card className="p-5 sm:p-7"><StatusSteps status={order.status} /></Card>
        <Card className="p-5 sm:p-7"><OrderSummary order={order} /></Card>
      </div>
    </>
  );
}

const steps: OrderStatus[] = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"];

function StatusSteps({ status }: { status: OrderStatus }) {
  if (status === "CANCELLED") return <p className="font-medium text-danger">This order was cancelled.</p>;
  const current = steps.indexOf(status);
  return (
    <ol className="grid gap-2 sm:grid-cols-4">
      {steps.map((step, index) => (
        <li key={step} aria-current={index === current ? "step" : undefined}
          className={`border-t-4 pt-2 ${index <= current ? "border-accent font-medium" : "border-line text-soft"}`}>
          {statusLabel[step]}
        </li>
      ))}
    </ol>
  );
}

export function OrderSummary({ order }: { order: Order }) {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <dl className="space-y-2 tabular-nums">
        {order.items.map((item) => (
          <div key={item.productId} className="flex justify-between gap-4">
            <dt>{item.productName}{item.quantity > 1 && ` × ${item.quantity}`}</dt>
            <dd>{formatPrice(item.unitPrice * item.quantity)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t border-line pt-2"><dt>Delivery</dt><dd>{formatPrice(order.shippingCost)}</dd></div>
        <div className="flex justify-between gap-4 font-semibold"><dt>Total, cash on delivery</dt><dd>{formatPrice(order.total)}</dd></div>
      </dl>
      <address className="break-words not-italic">
        <strong className="font-medium">{order.recipientName}</strong><br />
        {order.addressLine}<br />
        {order.city}, {order.country}<br />
        {order.phone}
      </address>
    </div>
  );
}
