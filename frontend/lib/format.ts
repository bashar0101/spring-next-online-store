import type { Audience, Concentration, OrderStatus } from "./types";

const money = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "TRY",
  currencyDisplay: "narrowSymbol",
});

const compactMoney = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "TRY",
  currencyDisplay: "narrowSymbol",
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatPrice = (amount: number) => money.format(amount);

export const formatCompactPrice = (amount: number) => (amount < 10_000 ? money.format(amount) : compactMoney.format(amount));

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

export const statusLabel: Record<OrderStatus, string> = {
  PENDING: "Placed",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const audienceLabel: Record<Audience, string> = { WOMEN: "Women", MEN: "Men", UNISEX: "Unisex" };

export const concentrationLabel: Record<Concentration, string> = {
  EXTRAIT: "Extrait de parfum",
  EAU_DE_PARFUM: "Eau de parfum",
  EAU_DE_TOILETTE: "Eau de toilette",
  EAU_DE_COLOGNE: "Eau de cologne",
};

export const perfumeDetails = (p: { concentration?: Concentration | null; sizeMl: number | null }) =>
  [p.concentration && concentrationLabel[p.concentration], p.sizeMl && `${p.sizeMl} ml`].filter(Boolean).join(", ");
