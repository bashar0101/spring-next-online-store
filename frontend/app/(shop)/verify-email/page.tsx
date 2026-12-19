import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth-card";
import { Loading } from "@/components/ui";
import { VerifyEmail } from "@/components/verify-email";

// no-referrer: the token in this URL is never sent to other sites
export const metadata: Metadata = { title: "Verify your email", referrer: "no-referrer" };

export default function VerifyEmailPage() {
  return (
    <AuthCard title="Verify your email">
      <Suspense fallback={<Loading />}><VerifyEmail /></Suspense>
    </AuthCard>
  );
}
