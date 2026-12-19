"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import type { Page } from "@/lib/types";

type Counts = { pendingOrders: number; lowStock: number; reloadCounts: () => void };

const CountsContext = createContext<Counts>({ pendingOrders: 0, lowStock: 0, reloadCounts: () => {} });

export const useCounts = () => useContext(CountsContext);

const countOf = (path: string) => api<Page<unknown>>(`${path}&size=1`).then((page) => page.totalElements);

// The small numbers in the sidebar. Loaded again on every page change and after an order or a product changes.
export function CountsProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [counts, setCounts] = useState({ pendingOrders: 0, lowStock: 0 });

  const reloadCounts = useCallback(() => {
    Promise.all([countOf("/admin/orders?status=PENDING"), countOf("/admin/products?stock=LOW")])
      .then(([pendingOrders, lowStock]) => setCounts({ pendingOrders, lowStock }))
      .catch(() => {});
  }, []);

  useEffect(reloadCounts, [pathname, reloadCounts]);

  const value = useMemo(() => ({ ...counts, reloadCounts }), [counts, reloadCounts]);
  return <CountsContext value={value}>{children}</CountsContext>;
}
