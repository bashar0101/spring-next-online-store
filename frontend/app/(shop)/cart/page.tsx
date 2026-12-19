import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { RequireUser } from "@/components/require-user";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return <RequireUser><PageTitle>Your cart</PageTitle><CartView /></RequireUser>;
}
