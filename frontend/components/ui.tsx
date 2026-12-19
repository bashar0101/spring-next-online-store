import Link from "next/link";
import { useId, type ComponentProps } from "react";
import { statusLabel } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";


const buttonStyles = {
  primary: "bg-ink text-white hover:bg-accent",
  secondary: "border border-line bg-card hover:border-ink",
  danger: "border border-danger/40 text-danger hover:bg-danger hover:text-white",
};

const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

type Variant = keyof typeof buttonStyles;

export function Button({ variant = "primary", className = "", ...props }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type="button" className={`${buttonBase} ${buttonStyles[variant]} ${className}`} {...props} />;
}

export function ButtonLink({ variant = "primary", className = "", ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${buttonBase} ${buttonStyles[variant]} ${className}`} {...props} />;
}

const inputStyles = "w-full rounded-xl border border-line bg-card px-3.5 py-2.5 transition-colors hover:border-soft aria-invalid:border-danger";

type FieldProps = { label: string; error?: string; hint?: string };

export function Field({ label, error, hint, ...props }: FieldProps & ComponentProps<"input">) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <input {...accessibility(id, error)} className={inputStyles} {...props} />
    </FieldShell>
  );
}

export function TextArea({ label, error, hint, ...props }: FieldProps & ComponentProps<"textarea">) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <textarea {...accessibility(id, error)} className={inputStyles} {...props} />
    </FieldShell>
  );
}

export function Select({ label, error, hint, ...props }: FieldProps & ComponentProps<"select">) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <select {...accessibility(id, error)} className={`${inputStyles} min-h-11`} {...props} />
    </FieldShell>
  );
}

// useId and not a fixed id like "email": Next.js keeps visited pages hidden in the document,
// so the login and sign-up pages would both have id="email" and the labels would point to the wrong input.
const accessibility = (id: string, error?: string) => ({
  id,
  "aria-invalid": !!error,
  "aria-describedby": `${id}-help`,
});

function FieldShell({ id, label, error, hint, children }: FieldProps & { id: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">{label}</label>
      {children}
      <p id={`${id}-help`} className={`mt-1 text-sm empty:hidden ${error ? "text-danger" : "text-soft"}`}>{error ?? hint}</p>
    </div>
  );
}

export function Alert({ children, kind = "error" }: { children: React.ReactNode; kind?: "error" | "success" }) {
  if (!children) return null;
  const color = kind === "error" ? "border-danger/30 bg-danger-soft text-danger" : "border-good/30 bg-good-soft text-good";
  return <div role={kind === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 ${color}`}>{children}</div>;
}

export function Card({ className = "", ...props }: ComponentProps<"section">) {
  return <section className={`rounded-2xl border border-line bg-card ${className}`} {...props} />;
}

const pillStyles = {
  neutral: "bg-muted text-soft",
  good: "bg-good-soft text-good",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  accent: "bg-accent-soft text-accent",
};

export type PillKind = keyof typeof pillStyles;

export function Pill({ kind = "neutral", children }: { kind?: PillKind; children: React.ReactNode }) {
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-sm font-medium leading-none ${pillStyles[kind]}`}>{children}</span>;
}

const statusKind: Record<OrderStatus, PillKind> = { PENDING: "warn", CONFIRMED: "accent", SHIPPED: "info", DELIVERED: "good", CANCELLED: "danger" };

export function StatusPill({ status }: { status: OrderStatus }) {
  return <Pill kind={statusKind[status]}>{statusLabel[status]}</Pill>;
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return <p role="status" className="py-16 text-center text-soft">{label}</p>;
}

export function PageTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="mb-8 text-3xl font-semibold">{children}</h1>;
}
