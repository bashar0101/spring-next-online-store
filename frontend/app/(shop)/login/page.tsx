import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth-card";
import { LoginForm } from "@/components/login-form";
import { Loading } from "@/components/ui";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthCard title="Log in">
      <Suspense fallback={<Loading />}>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
