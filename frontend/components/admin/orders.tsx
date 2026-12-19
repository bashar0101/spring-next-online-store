"use client";

import { ChevronDown } from "lucide-react";
import { Fragment, useState } from "react";
import { OrderSummary } from "@/components/order-views";
import { Pager } from "@/components/pager";
import { Alert, Button, Card, Loading, PageTitle, StatusPill } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { formatDate, formatPrice, statusLabel } from "@/lib/format";
import type { AdminOrder, OrderStatus, Page } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { useQuery } from "@/lib/use-query";
import { useCounts } from "./counts";
import { FilterSelect, SearchBox, td, th } from "./filters";

export function AdminOrders() {
  const query = useQuery();
  const status = query.get("status");
  const search = query.get("search");
  const params = new URLSearchParams({ page: String(query.page), search, ...(status && { status }) });
  const { data, error, reload } = useApi<Page<AdminOrder>>(`/admin/orders?${params}`);

  return (
    <>
      <PageTitle>Orders</PageTitle>
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox value={search} label="Order number, name or email" onSearch={(value) => query.set("search", value)} />
        <FilterSelect value={status} label="Status" options={{ "": "All orders", ...statusLabel }} onChange={(value) => query.set("status", value)} />
      </div>
      <Alert>{error}</Alert>
      {!data && !error && <Loading />}
      {data?.totalElements === 0 && <Card className="p-12 text-center text-soft">No orders here.</Card>}
      {data && data.totalElements > 0 && <Card className="overflow-hidden"><OrdersTable orders={data.content} onChanged={reload} /></Card>}
      {data && <Pager page={data.page} totalPages={data.totalPages} onChange={(page) => query.set("page", page ? String(page) : "")} />}
    </>
  );
}

const medium = "hidden @2xl:table-cell";
const wide = "hidden @4xl:table-cell";

export function OrdersTable({ orders, onChanged }: { orders: AdminOrder[]; onChanged: () => void }) {
  const [openId, setOpenId] = useState<number | null>(null);

  if (orders.length === 0) return <p className="px-5 pb-8 text-soft">No orders yet.</p>;
  return (
    // @container: the table looks at the width of its card, not of the screen. In a narrow card
    // city and date go first, so status and total are always visible. Both are in the details too.
    <div className="@container relative overflow-x-auto">
      <table className="w-full">
        <thead className="border-b border-line bg-muted/50 text-sm">
          <tr>
            <th className={th}>Order</th><th className={th}>Customer</th><th className={`${th} ${wide}`}>City</th><th className={`${th} ${medium}`}>Date</th>
            <th className={th}>Status</th><th className={`${th} text-right`}>Total</th><th className={th}><span className="sr-only">Details</span></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((item) => {
            const { order, customerEmail } = item;
            const open = openId === order.id;
            return (
              <Fragment key={order.id}>
                <tr className="border-b border-line last:border-0 hover:bg-muted/40">
                  <td className={`${td} font-medium`}>#{order.id}</td>
                  <td className={`${td} max-w-44`}><span className="block truncate">{order.recipientName}</span><span className="block truncate text-sm text-soft">{customerEmail}</span></td>
                  <td className={`${td} ${wide}`}>{order.city}</td>
                  <td className={`${td} ${medium} whitespace-nowrap text-soft`}>{formatDate(order.createdAt)}</td>
                  <td className={td}><StatusPill status={order.status} /></td>
                  <td className={`${td} text-right font-semibold tabular-nums`}>{formatPrice(order.total)}</td>
                  <td className={td}>
                    <button type="button" aria-expanded={open} aria-label={`Details of order ${order.id}`} onClick={() => setOpenId(open ? null : order.id)}
                      className="grid size-10 place-items-center rounded-lg hover:bg-muted">
                      <ChevronDown size={18} aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`} />
                    </button>
                  </td>
                </tr>
                {open && <tr className="border-b border-line bg-muted/40"><td colSpan={7} className="p-5"><OrderDetails item={item} onChanged={onChanged} /></td></tr>}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const actionLabel: Record<OrderStatus, string> = {
  PENDING: "",
  CONFIRMED: "Confirm order",
  SHIPPED: "Mark as shipped",
  DELIVERED: "Mark as delivered",
  CANCELLED: "Cancel order",
};

function OrderDetails({ item: { order, nextStatuses }, onChanged }: { item: AdminOrder; onChanged: () => void }) {
  const { reloadCounts } = useCounts();
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState<string>();

  async function changeStatus(status: OrderStatus) {
    if (status === "CANCELLED" && !confirmCancel) {
      setConfirmCancel(true); // cancelling cannot be undone, so ask for a second click
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      await api(`/admin/orders/${order.id}/status`, { method: "PUT", body: { status } });
      onChanged();
      reloadCounts();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
      setConfirmCancel(false);
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-soft">Ordered on {formatDate(order.createdAt)}</p>
      <OrderSummary order={order} />
      <Alert>{error}</Alert>
      {nextStatuses.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {nextStatuses.map((status) => (
            <Button key={status} variant={status === "CANCELLED" ? "danger" : "primary"} disabled={busy} onClick={() => changeStatus(status)}>
              {status === "CANCELLED" && confirmCancel ? "Yes, cancel and return the stock" : actionLabel[status]}
            </Button>
          ))}
          {confirmCancel && <Button variant="secondary" onClick={() => setConfirmCancel(false)}>Keep order</Button>}
        </div>
      )}
    </div>
  );
}
