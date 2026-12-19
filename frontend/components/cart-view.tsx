"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { Cart } from "@/lib/types";
import { ProductPhoto } from "./product-photo";
import { useSession } from "./session-provider";
import { Alert, Button, ButtonLink, Card, Loading } from "./ui";

export function CartView() {
  const { cart, setCart, reloadCart } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  // Someone else may have bought an item since the cart was loaded
  useEffect(() => {
    reloadCart().catch(() => {});
  }, [reloadCart]);

  // Every change returns the whole new cart, so the page always shows what the server has
  async function change(productId: number, quantity: number) {
    setBusy(true);
    setError(undefined);
    try {
      setCart(
        quantity === 0
          ? await api<Cart>(`/cart/items/${productId}`, { method: "DELETE" })
          : await api<Cart>(`/cart/items/${productId}`, { method: "PUT", body: { quantity } }),
      );
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (!cart) return <Loading />;
  if (cart.items.length === 0) {
    return (
      <Card className="px-6 py-16 text-center">
        <ShoppingBag size={36} aria-hidden className="mx-auto mb-4 text-soft" />
        <p className="mb-6 text-lg">Your cart is empty.</p>
        <ButtonLink href="/shop">See all perfumes</ButtonLink>
      </Card>
    );
  }
  const hasUnavailable = cart.items.some((item) => !item.available);

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_22rem]">
      <Card className="px-5">
      <ul className="divide-y divide-line">
        {cart.items.map((item) => (
          <li key={item.productId} className="flex gap-4 py-5">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted">
              <ProductPhoto url={item.imageUrl} name={item.name} sizes="96px" />
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/products/${item.productId}`} className="text-lg font-semibold hover:underline">{item.name}</Link>
              <p className="text-soft">{[item.brand, item.sizeMl && `${item.sizeMl} ml`].filter(Boolean).join(", ")}</p>
              {item.quantity > 1 && <p className="text-sm text-soft">{formatPrice(item.price)} each</p>}
              {!item.available && <p className="text-danger">No longer available. Remove it to continue.</p>}
              <div className="mt-2 flex flex-wrap items-center gap-4">
                {item.available && item.stock > 1 && (
                  <label className="flex items-center gap-2 text-sm">
                    Quantity
                    <select
                      value={item.quantity}
                      disabled={busy}
                      onChange={(event) => change(item.productId, Number(event.target.value))}
                      className="rounded-lg border border-line bg-card px-2 py-1.5"
                    >
                      {Array.from({ length: Math.max(Math.min(item.stock, 20), item.quantity) }, (_, i) => i + 1).map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                )}
                <button type="button" disabled={busy} onClick={() => change(item.productId, 0)} className="py-1.5 text-sm underline underline-offset-4">
                  Remove
                </button>
              </div>
            </div>
            <p className="text-lg font-semibold tabular-nums">{formatPrice(item.price * item.quantity)}</p>
          </li>
        ))}
      </ul>
      </Card>
      <Card className="space-y-4 p-5 lg:sticky lg:top-24">
        <p className="flex items-baseline justify-between text-lg">Total <strong className="text-2xl font-semibold tabular-nums">{formatPrice(cart.itemsTotal)}</strong></p>
        <p className="text-sm text-soft">Delivery is added in the next step, when we know your city.</p>
        <Alert>{error}</Alert>
        {hasUnavailable ? <Button disabled className="w-full">Checkout</Button> : <ButtonLink href="/checkout" className="w-full">Checkout</ButtonLink>}
      </Card>
    </div>
  );
}
