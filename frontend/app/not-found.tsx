import { NotFoundMessage } from "@/components/not-found-message";
import { ShopShell } from "@/components/shop-shell";

// For addresses that match no page. They are outside (shop), so we add the header here.
export default function NotFound() {
  return <ShopShell><NotFoundMessage /></ShopShell>;
}
