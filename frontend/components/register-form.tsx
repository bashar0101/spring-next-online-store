"use client";

import { api } from "@/lib/api";
import { useTemporaryState } from "@/lib/use-temporary-state";
import { Alert, Button, Field } from "./ui";
import { useSubmit } from "./use-submit";

export function RegisterForm() {
  const [sentTo, setSentTo] = useTemporaryState<string | undefined>(undefined);

  const { onSubmit, pending, error, fieldErrors } = useSubmit(async ({ fullName, email, phone, password }) => {
    await api("/auth/register", { method: "POST", body: { fullName, email, phone: phone || null, password } });
    setSentTo(email);
  });

  if (sentTo) {
    return (
      <p>
        We sent a link to <strong className="break-words">{sentTo}</strong>. Open it to finish creating your account. It works for 24 hours.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Field label="Full name" name="fullName" autoComplete="name" maxLength={100} required error={fieldErrors.fullName} />
      <Field label="Email" name="email" type="email" autoComplete="email" required error={fieldErrors.email} />
      <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" error={fieldErrors.phone} />
      <Field label="Password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required
        hint="At least 8 characters" error={fieldErrors.password} />
      <Alert>{error}</Alert>
      <Button type="submit" disabled={pending} className="w-full">{pending ? "Creating account…" : "Create account"}</Button>
    </form>
  );
}
