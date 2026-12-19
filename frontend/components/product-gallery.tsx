"use client";

import { useState } from "react";
import type { ProductImage } from "@/lib/types";
import { ProductPhoto } from "./product-photo";

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [selected, setSelected] = useState(0);
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-3xl border border-line">
        <ProductPhoto url={images[selected]?.url} name={name} sizes="(min-width: 768px) 50vw, 100vw" eager />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-3">
          {images.map((image, index) => (
            <li key={image.id}>
              <button type="button" aria-label={`Photo ${index + 1}`} aria-pressed={index === selected} onClick={() => setSelected(index)}
                className="relative block size-18 overflow-hidden rounded-xl border-2 border-transparent aria-pressed:border-ink">
                <ProductPhoto url={image.url} name="" sizes="72px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
