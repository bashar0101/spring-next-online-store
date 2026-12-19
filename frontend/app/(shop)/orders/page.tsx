import type { Metadata } from "next";
import { OrderList } from "@/components/order-views";
import { RequireUser } from "@/components/require-user";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "My orders" };

export default function OrdersPage() {
  return <RequireUser><PageTitle>My orders</PageTitle><OrderList /></RequireUser>;
}
