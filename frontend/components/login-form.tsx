"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useTemporaryState } from "@/lib/use-temporary-state";
import { useSession } from "./session-provider";
import { Alert, Button, Field } from "./ui";
import { useSubmit } from "./use-submit";

// ?next= comes from the URL, so anyone can write it. Only allow addresses on our own site,
// otherwise a link like /login?next=https://evil.com could send people to a fake shop after login.
function safeNext(next: string | null) {
  const url = new URL(next ?? "/", window.location.origin);
  return url.origin === window.location.origin ? url.pathname + url.search : "/";
}

export function LoginForm() {
  const { login } = useSession();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [unverifiedEmail, setUnverifiedEmail] = useTemporaryState<string | undefined>(undefined);

  const { onSubmit, pending, error } = useSubmit(async ({ email, password }) => {
    setUnverifiedEmail(undefined);
    try {
      await login(email, password);
    } catch (e) {
      if (e instanceof ApiError && e.status === 403) setUnverifiedEmail(email);
      throw e;
    }
    router.replace(safeNext(next));
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <Alert>{error}</Alert>
      {unverifiedEmail && <ResendVerification email={unverifiedEmail} />}
      <Button type="submit" disabled={pending} className="w-full">{pending ? "Logging in…" : "Log in"}</Button>
      <div className="flex justify-between text-sm">
        <Link href="/forgot-password" className="underline underline-offset-4">Forgot password?</Link>
        <Link href="/register" className="underline underline-offset-4">Create an account</Link>
      </div>
    </form>
  );
}

function ResendVerification({ email }: { email: string }) {
  const [sent, setSent] = useState(false);
  if (sent) return <Alert kind="success">A new email is on its way. Check your spam folder too.</Alert>;
  return (
    <Button
      variant="secondary"
      className="w-full"
      onClick={async () => {
        await api("/auth/resend-verification", { method: "POST", body: { email } }).catch(() => {});
        setSent(true);
      }}
    >
      Send the verification email again
    </Button>
  );
}
