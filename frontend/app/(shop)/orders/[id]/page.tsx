import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetails } from "@/components/order-views";
import { RequireUser } from "@/components/require-user";
import { Loading } from "@/components/ui";

export const metadata: Metadata = { title: "Order" };

export default function OrderPage({ params }: PageProps<"/orders/[id]">) {
  return (
    <RequireUser>
      <Suspense fallback={<Loading />}><OrderDetails params={params} /></Suspense>
    </RequireUser>
  );
}
