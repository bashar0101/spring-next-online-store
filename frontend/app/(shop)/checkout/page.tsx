import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { RequireUser } from "@/components/require-user";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return <RequireUser><PageTitle>Checkout</PageTitle><CheckoutForm /></RequireUser>;
}
