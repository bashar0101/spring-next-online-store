"use client";

import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { useTemporaryState } from "@/lib/use-temporary-state";
import { Alert, Button, ButtonLink, Field } from "./ui";
import { useSubmit } from "./use-submit";

export function ForgotPasswordForm() {
  const [sent, setSent] = useTemporaryState(false);
  const { onSubmit, pending, error } = useSubmit(async ({ email }) => {
    await api("/auth/forgot-password", { method: "POST", body: { email } });
    setSent(true);
  });

  // Never says whether the account exists
  if (sent) return <p>If this email has an account, a link is on its way. It works for 30 minutes.</p>;
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <p className="text-soft">We will send you a link to choose a new password.</p>
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Alert>{error}</Alert>
      <Button type="submit" disabled={pending} className="w-full">{pending ? "Sending…" : "Send the link"}</Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const token = useSearchParams().get("token");
  const [done, setDone] = useTemporaryState(false);
  const { onSubmit, pending, error, fieldErrors } = useSubmit(async ({ newPassword }) => {
    await api("/auth/reset-password", { method: "POST", body: { token, newPassword } });
    setDone(true);
  });

  if (!token) return <Alert>This link is not complete. Please open the link from the email again.</Alert>;
  if (done) {
    return (
      <div className="space-y-5">
        <p>Your password is changed. Log in with the new one.</p>
        <ButtonLink href="/login">Log in</ButtonLink>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Field label="New password" name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={72} required
        hint="At least 8 characters" error={fieldErrors.newPassword} />
      <Alert>{error}</Alert>
      <Button type="submit" disabled={pending} className="w-full">{pending ? "Saving…" : "Save new password"}</Button>
    </form>
  );
}
