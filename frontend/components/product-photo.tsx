import Image from "next/image";
import { Bottle, bottleLook } from "./bottle";

// The parent needs "relative" and a size: the picture fills it.
// name: the perfume name without the size, so all sizes get the same drawn bottle
export function ProductPhoto({ url, name, sizes, eager = false }: { url?: string | null; name: string; sizes: string; eager?: boolean }) {
  if (!url) {
    return (
      <span className="absolute inset-0 grid place-items-center" style={{ background: bottleLook(name).tint.back }}>
        <Bottle name={name} className="h-[78%] w-auto" />
      </span>
    );
  }
  return <Image src={url} alt={name} fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="object-cover" />;
}
