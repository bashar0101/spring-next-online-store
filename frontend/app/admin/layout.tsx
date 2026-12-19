import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/shell";
import { RequireUser } from "@/components/require-user";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense>
      <RequireUser admin>
        <AdminShell><Suspense>{children}</Suspense></AdminShell>
      </RequireUser>
    </Suspense>
  );
}
