"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import type { Cart } from "@/lib/types";
import { useSession } from "./session-provider";
import { Alert, Button, ButtonLink } from "./ui";

export function AddToCart({ productId, inStock }: { productId: number; inStock: boolean }) {
  const { user, cart, setCart } = useSession();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  if (!inStock) return <Button disabled className="w-full text-lg sm:w-auto sm:min-w-64">Sold out</Button>;
  if (cart?.items.some((item) => item.productId === productId)) {
    return <ButtonLink href="/cart" className="w-full text-lg sm:w-auto sm:min-w-64"><Check size={20} aria-hidden /> In your cart. Go to cart</ButtonLink>;
  }

  async function add() {
    if (!user) {
      router.push(`/login?next=/products/${productId}`);
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      setCart(await api<Cart>(`/cart/items/${productId}`, { method: "PUT", body: { quantity: 1 } }));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <Button onClick={add} disabled={pending || user === undefined} className="w-full text-lg sm:w-auto sm:min-w-64">
        <ShoppingBag size={20} aria-hidden /> {pending ? "Adding…" : "Add to cart"}
      </Button>
      <Alert>{error}</Alert>
    </div>
  );
}
