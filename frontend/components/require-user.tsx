"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "./session-provider";
import { Loading } from "./ui";

// Sends visitors to the login page. Only for comfort: without it they would see an empty page
// and 401 errors, because the API refuses to send private data anyway.
export function RequireUser({ admin = false, children }: { admin?: boolean; children: React.ReactNode }) {
  const { user } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (user === null) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [user, router, pathname]);

  if (!user) return <Loading />;
  if (admin && user.role !== "ADMIN") {
    return <p className="py-16 text-center">This page is only for the shop owner.</p>;
  }
  return children;
}
