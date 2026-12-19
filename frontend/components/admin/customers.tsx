"use client";

import Link from "next/link";
import { Pager } from "@/components/pager";
import { Alert, Card, Loading, PageTitle, Pill } from "@/components/ui";
import { formatDate, formatPrice } from "@/lib/format";
import type { Customer, Page } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { useQuery } from "@/lib/use-query";
import { SearchBox, td, th } from "./filters";

export function AdminCustomers() {
  const query = useQuery();
  const search = query.get("search");
  const { data, error } = useApi<Page<Customer>>(`/admin/customers?${new URLSearchParams({ page: String(query.page), search })}`);

  return (
    <>
      <PageTitle>Customers</PageTitle>
      <div className="mb-4"><SearchBox value={search} label="Name or email" onSearch={(value) => query.set("search", value)} /></div>
      <Alert>{error}</Alert>
      {!data && !error && <Loading />}
      {data?.totalElements === 0 && <Card className="p-12 text-center text-soft">{search ? "Nobody matches this search." : "Nobody has an account yet."}</Card>}
      {data && data.totalElements > 0 && (
        <Card className="relative overflow-x-auto">
          <table className="w-full min-w-3xl">
            <thead className="border-b border-line bg-muted/50 text-sm">
              <tr>
                <th className={th}>Customer</th><th className={th}>Phone</th><th className={th}>Email</th><th className={th}>Last order</th>
                <th className={`${th} text-right`}>Orders</th><th className={`${th} text-right`}>Total, with delivery</th>
              </tr>
            </thead>
            <tbody>
              {data.content.map((customer) => (
                <tr key={customer.id} className="border-b border-line last:border-0 hover:bg-muted/40">
                  <td className={td}><span className="block font-medium">{customer.fullName}</span><span className="block text-sm text-soft">{customer.email}</span></td>
                  <td className={td}>{customer.phone ?? "–"}</td>
                  <td className={td}>{customer.emailVerified ? <Pill kind="good">Verified</Pill> : <Pill kind="warn">Not verified</Pill>}</td>
                  <td className={`${td} whitespace-nowrap text-soft`}>{customer.lastOrderAt ? formatDate(customer.lastOrderAt) : "–"}</td>
                  <td className={`${td} text-right tabular-nums`}>
                    {customer.orders > 0 ? <Link href={`/admin/orders?search=${encodeURIComponent(customer.email)}`} className="underline underline-offset-4">{customer.orders}</Link> : 0}
                  </td>
                  <td className={`${td} text-right font-semibold tabular-nums`}>{formatPrice(customer.totalSpent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      {data && <Pager page={data.page} totalPages={data.totalPages} onChange={(page) => query.set("page", page ? String(page) : "")} />}
    </>
  );
}
