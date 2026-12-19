"use client";

import { useRouter } from "next/navigation";
import { use, useId, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import type { AdminProduct } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { useCounts } from "./counts";
import { useTemporaryState } from "@/lib/use-temporary-state";
import { ProductPhoto } from "@/components/product-photo";
import { Alert, Button, Card, Field, Loading, PageTitle, Select, TextArea } from "@/components/ui";
import { useSubmit } from "@/components/use-submit";
import { audienceLabel, concentrationLabel } from "@/lib/format";

export function ProductForm({ product, saved, onSaved }: { product?: AdminProduct; saved?: boolean; onSaved?: (product: AdminProduct) => void }) {
  const router = useRouter();

  const { onSubmit, pending, error, fieldErrors } = useSubmit(async (form) => {
    // version: the API refuses to save if the product changed after we loaded it, e.g. somebody bought it
    const body = { ...form, version: product?.version };
    if (product) {
      onSaved?.(await api<AdminProduct>(`/admin/products/${product.id}`, { method: "PUT", body }));
    } else {
      const created = await api<AdminProduct>("/admin/products", { method: "POST", body });
      router.push(`/admin/products/${created.id}`);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Card className="space-y-5 p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Perfume</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" name="name" defaultValue={product?.name} maxLength={150} required error={fieldErrors.name} hint="Without brand and size" />
          <Field label="Brand" name="brand" defaultValue={product?.brand ?? ""} maxLength={80} required error={fieldErrors.brand} />
          <Select label="Type" name="concentration" defaultValue={product?.concentration ?? "EAU_DE_PARFUM"} error={fieldErrors.concentration}>
            {Object.entries(concentrationLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Select>
          <Select label="For" name="audience" defaultValue={product?.audience ?? "UNISEX"} error={fieldErrors.audience}>
            {Object.entries(audienceLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Select>
        </div>
        <TextArea label="Description" name="description" defaultValue={product?.description ?? ""} rows={4} maxLength={5000} error={fieldErrors.description} />
      </Card>
      <Card className="space-y-5 p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Notes</h2>
        <Field label="Top" name="topNotes" defaultValue={product?.topNotes ?? ""} maxLength={255} placeholder="Bergamot, pink pepper" error={fieldErrors.topNotes} />
        <Field label="Heart" name="heartNotes" defaultValue={product?.heartNotes ?? ""} maxLength={255} placeholder="Rose, jasmine" error={fieldErrors.heartNotes} />
        <Field label="Base" name="baseNotes" defaultValue={product?.baseNotes ?? ""} maxLength={255} placeholder="Amber, musk" error={fieldErrors.baseNotes} />
      </Card>
      <Card className="space-y-5 p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold">Size, price and stock</h2>
          <p className="text-soft">Add each size as its own perfume, with the same name, brand and type. The shop then shows them together.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Size (ml)" name="sizeMl" type="number" min="1" max="5000" step="1" defaultValue={product?.sizeMl ?? undefined} required error={fieldErrors.sizeMl} />
          <Field label="Price (₺)" name="price" type="number" min="0.01" step="0.01" inputMode="decimal" defaultValue={product?.price} required error={fieldErrors.price} />
          <Field label="In stock" name="stock" type="number" min="0" step="1" defaultValue={product?.stock} required error={fieldErrors.stock} />
        </div>
      </Card>
      <Alert>{error}</Alert>
      {saved && <Alert kind="success">Saved.</Alert>}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : product ? "Save changes" : "Save and add photos"}</Button>
    </form>
  );
}

export function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: product, error, setData } = useApi<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`);
  const [saved, setSaved] = useTemporaryState(false);
  const { reloadCounts } = useCounts();

  if (error) return <Alert>{error}</Alert>;
  if (!product) return <Loading />;
  return (
    <>
      <PageTitle>{product.name}</PageTitle>
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1fr_26rem]">
        {/* New version = new key = a fresh form that shows the newest values */}
        <ProductForm key={product.version} product={product} saved={saved} onSaved={(p) => { setData(p); setSaved(true); reloadCounts(); }} />
        <ProductImages product={product} onChange={setData} />
      </div>
    </>
  );
}

const MAX_IMAGES = 5;
const MAX_BYTES = 5 * 1024 * 1024;

function ProductImages({ product, onChange }: { product: AdminProduct; onChange: (product: AdminProduct) => void }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(undefined);
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ""; // so choosing the same file again works
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setError("This photo is larger than 5 MB.");
      return;
    }
    void run(async () => {
      const body = new FormData();
      body.append("file", file);
      const { images } = await api<AdminProduct>(`/admin/products/${product.id}/images`, { method: "POST", body });
      onChange({ ...product, images }); // keep our version number, so the form still notices other changes
    });
  }

  const remove = (imageId: number) =>
    run(async () => {
      await api(`/admin/products/${product.id}/images/${imageId}`, { method: "DELETE" });
      onChange({ ...product, images: product.images.filter((image) => image.id !== imageId) });
    });

  return (
    <Card aria-labelledby={`${id}-title`} className="p-5 sm:p-6">
      <h2 id={`${id}-title`} className="mb-1 text-lg font-semibold">Photos</h2>
      <p className="mb-4 text-soft">The first one is shown in the shop. Up to {MAX_IMAGES}, 5 MB each.</p>
      <ul className="mb-4 grid grid-cols-3 gap-4">
        {product.images.map((image, index) => (
          <li key={image.id}>
            <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
              <ProductPhoto url={image.url} name={`${product.name}, photo ${index + 1}`} sizes="200px" />
            </div>
            <button type="button" disabled={busy} onClick={() => remove(image.id)} className="py-2 text-sm underline underline-offset-4">
              Delete photo {index + 1}
            </button>
          </li>
        ))}
      </ul>
      <Alert>{error}</Alert>
      {product.images.length < MAX_IMAGES && (
        <div className="mt-4">
          <label htmlFor={id} className="mb-1.5 block font-medium">{busy ? "Please wait…" : "Add a photo"}</label>
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => upload(event.currentTarget)}
            className="block w-full text-sm file:mr-4 file:min-h-11 file:rounded-xl file:border file:border-line file:bg-card file:px-5 file:font-medium" />
        </div>
      )}
    </Card>
  );
}
