"use client";

import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { useTemporaryState } from "@/lib/use-temporary-state";
import { Alert, Button, ButtonLink } from "./ui";
import { useSubmit } from "./use-submit";

// A button instead of verifying on page load: some mail programs open every link to scan it,
// and that would use up the one-time token before the person clicks.
export function VerifyEmail() {
  const token = useSearchParams().get("token");
  const [done, setDone] = useTemporaryState(false);
  const { onSubmit, pending, error } = useSubmit(async () => {
    await api("/auth/verify-email", { method: "POST", body: { token } });
    setDone(true);
  });

  if (!token) return <Alert>This link is not complete. Please open the link from the email again.</Alert>;
  if (done) {
    return (
      <div className="space-y-5">
        <p>Your email is verified. You can log in now.</p>
        <ButtonLink href="/login">Log in</ButtonLink>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <p>One click and your account is ready.</p>
      <Alert>{error}</Alert>
      <Button type="submit" disabled={pending}>{pending ? "Verifying…" : "Verify my email"}</Button>
    </form>
  );
}
