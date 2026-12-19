"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { Order, ShippingRate } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { useSession } from "./session-provider";
import { Alert, Button, ButtonLink, Card, Field, Loading, Select } from "./ui";
import { useSubmit } from "./use-submit";

export function CheckoutForm() {
  const { user, cart, reloadCart } = useSession();
  const router = useRouter();
  const rates = useApi<ShippingRate[]>("/shipping/rates");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [quotedCity, setQuotedCity] = useState("");

  const cityListId = useId();

  useEffect(() => {
    reloadCart().catch(() => {});
  }, [reloadCart]);

  useEffect(() => {
    const timer = setTimeout(() => setQuotedCity(city.trim()), 400);
    return () => clearTimeout(timer);
  }, [city]);

  const countries = [...new Set(rates.data?.map((rate) => rate.country))];
  const selectedCountry = country || (countries.length === 1 ? countries[0] : "");
  const ready = selectedCountry !== "" && quotedCity !== "" && quotedCity === city.trim();
  const quote = useApi<{ price: number }>(
    ready ? `/shipping/quote?${new URLSearchParams({ country: selectedCountry, city: quotedCity })}` : null,
  );

  // Add in kuruş (whole numbers): 0.1 + 0.2 is not 0.3 in JavaScript
  const total = cart && quote.data && (Math.round(cart.itemsTotal * 100) + Math.round(quote.data.price * 100)) / 100;

  const { onSubmit, pending, error, fieldErrors } = useSubmit(async ({ recipientName, phone, addressLine }) => {
    try {
      const order = await api<Order>("/orders", {
        method: "POST",
        body: { recipientName, phone, country: selectedCountry, city: quotedCity, addressLine, expectedTotal: total },
      });
      router.replace(`/orders/${order.id}?new=1`);
    } catch (e) {
      // Sold out or price changed: load what is true now, the message explains the rest
      if (e instanceof ApiError && e.status === 409) {
        quote.reload();
        await reloadCart();
      }
      throw e;
    }
    await reloadCart().catch(() => {}); // the server emptied it
  });

  if (!cart || !user || (!rates.data && !rates.error)) return <Loading />;
  if (rates.error) return <Alert>{rates.error}</Alert>;
  if (cart.items.length === 0 && !pending) {
    return (
      <div className="space-y-6">
        <Alert>{error}</Alert>
        <p className="text-soft">Your cart is empty.</p>
        <ButtonLink href="/shop">See all perfumes</ButtonLink>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_24rem]">
      <Card className="space-y-5 p-5 sm:p-7">
        <h2 className="text-lg font-semibold">Where should it go?</h2>
        <Field label="Name of the person receiving it" name="recipientName" defaultValue={user.fullName} autoComplete="name" maxLength={100} required error={fieldErrors.recipientName} />
        <Field label="Phone" name="phone" type="tel" defaultValue={user.phone ?? ""} autoComplete="tel" required error={fieldErrors.phone} hint="The courier calls this number" />
        <Select label="Country" name="country" value={selectedCountry} onChange={(event) => setCountry(event.target.value)} required error={fieldErrors.country}>
          <option value="" disabled>Choose a country</option>
          {countries.map((name) => <option key={name}>{name}</option>)}
        </Select>
        <Field label="City" name="city" value={city} onChange={(event) => setCity(event.target.value)} list={cityListId} autoComplete="address-level2" maxLength={100} required error={fieldErrors.city ?? quote.error} />
        <datalist id={cityListId}>
          {rates.data?.filter((rate) => rate.country === selectedCountry && rate.city).map((rate) => <option key={rate.id} value={rate.city!} />)}
        </datalist>
        <Field label="Address" name="addressLine" autoComplete="street-address" maxLength={255} required error={fieldErrors.addressLine} hint="Street, building, floor and door number" />
      </Card>

      <Card className="p-5 sm:p-7 lg:sticky lg:top-24">
        <h2 className="mb-4 text-lg font-semibold">Your order</h2>
        <dl className="space-y-2 tabular-nums">
          {cart.items.map((item) => (
            <div key={item.productId} className="flex justify-between gap-4">
              <dt className="min-w-0 break-words">{item.name}{item.sizeMl && `, ${item.sizeMl} ml`}{item.quantity > 1 && ` × ${item.quantity}`}{!item.available && <span className="block text-danger">No longer available</span>}</dt>
              <dd>{formatPrice(item.price * item.quantity)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 border-t border-line pt-2">
            <dt>Delivery</dt>
            <dd>{quote.data ? formatPrice(quote.data.price) : <span className="text-soft">Enter your city</span>}</dd>
          </div>
          <div className="flex justify-between gap-4 text-lg font-semibold">
            <dt>Total</dt>
            <dd>{total ? formatPrice(total) : "–"}</dd>
          </div>
        </dl>
        <p className="my-4 text-sm text-soft">You pay in cash when it arrives.</p>
        <div className="space-y-4">
          <Alert>{error}</Alert>
          <Button type="submit" className="w-full" disabled={pending || !total || cart.items.some((item) => !item.available)}>
            {pending ? "Placing order…" : "Place order"}
          </Button>
        </div>
      </Card>
    </form>
  );
}
