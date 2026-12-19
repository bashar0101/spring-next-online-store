"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

// Keeps filters in the address bar (/admin/orders?status=PENDING), so a filtered list can be
// linked to, reloaded and opened with the back button. Changing a filter goes back to page 1.
export function useQuery() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const set = useCallback(
    (name: string, value: string) => {
      const next = new URLSearchParams(params);
      if (value) next.set(name, value);
      else next.delete(name);
      if (name !== "page") next.delete("page");
      router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
    },
    [params, pathname, router],
  );

  return { get: (name: string) => params.get(name) ?? "", set, page: Math.max(0, Number(params.get("page")) || 0) };
}
