"use client";

import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { ShippingRate } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { Alert, Button, Card, Field, Loading, PageTitle } from "@/components/ui";
import { useSubmit } from "@/components/use-submit";

export function AdminShipping() {
  const { data: rates, error, reload } = useApi<ShippingRate[]>("/shipping/rates");
  const [editing, setEditing] = useState<ShippingRate>();
  const [deleteError, setDeleteError] = useState<string>();

  async function remove(rate: ShippingRate) {
    setDeleteError(undefined);
    try {
      await api(`/admin/shipping-rates/${rate.id}`, { method: "DELETE" });
      if (editing?.id === rate.id) setEditing(undefined);
      reload();
    } catch (e) {
      setDeleteError(errorMessage(e));
    }
  }

  return (
    <>
      <PageTitle>Delivery prices</PageTitle>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_24rem]">
        <Card className="px-5 py-2">
          <Alert>{error ?? deleteError}</Alert>
          {!rates && !error && <Loading />}
          {rates?.length === 0 && <p className="py-8 text-soft">No prices yet. Customers cannot order until you add one.</p>}
          <ul className="divide-y divide-line">
            {rates?.map((rate) => (
              <li key={rate.id} className="flex flex-wrap items-center gap-4 py-3">
                <span className="min-w-40 flex-1">{rate.country}, {rate.city ?? <em>all other cities</em>}</span>
                <span className="tabular-nums">{formatPrice(rate.price)}</span>
                <Button variant="secondary" onClick={() => setEditing(rate)}>Edit</Button>
                <Button variant="danger" onClick={() => remove(rate)}>Delete</Button>
              </li>
            ))}
          </ul>
        </Card>
        {/* A new key makes React build a fresh form, so the fields show the chosen price */}
        <RateForm key={editing?.id ?? "new"} rate={editing} onDone={() => { setEditing(undefined); reload(); }} onCancel={() => setEditing(undefined)} />
      </div>
    </>
  );
}

function RateForm({ rate, onDone, onCancel }: { rate?: ShippingRate; onDone: () => void; onCancel: () => void }) {
  const { onSubmit, pending, error, fieldErrors } = useSubmit(async ({ country, city, price }) => {
    await api(rate ? `/admin/shipping-rates/${rate.id}` : "/admin/shipping-rates", {
      method: rate ? "PUT" : "POST",
      body: { country, city, price },
    });
    onDone();
  });

  return (
    <form onSubmit={onSubmit} className="h-fit space-y-5 rounded-2xl border border-line bg-card p-5">
      <h2 className="text-xl font-semibold">{rate ? "Change price" : "Add price"}</h2>
      <Field label="Country" name="country" defaultValue={rate?.country ?? "Türkiye"} maxLength={100} required error={fieldErrors.country} />
      <Field label="City" name="city" defaultValue={rate?.city ?? ""} maxLength={100} hint="Leave empty for all other cities in this country" error={fieldErrors.city} />
      <Field label="Price (₺)" name="price" type="number" min="0" step="0.01" inputMode="decimal" defaultValue={rate?.price} required error={fieldErrors.price} />
      <Alert>{error}</Alert>
      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save"}</Button>
        {rate && <Button variant="secondary" onClick={onCancel}>Back to new price</Button>}
      </div>
    </form>
  );
}
