"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import type { Cart, User } from "@/lib/types";

type Session = {
  user: User | null | undefined; // undefined = still loading, null = not logged in
  cart: Cart | undefined;
  setCart: (cart: Cart) => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  reloadCart: () => Promise<void>;
};

const SessionContext = createContext<Session | null>(null);

// This only decides what to SHOW. The real protection is in Spring Security.
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [cart, setCart] = useState<Cart>();

  const reloadCart = useCallback(async () => setCart(await api<Cart>("/cart")), []);

  // JavaScript cannot read the HttpOnly cookie, so we ask the API who we are
  useEffect(() => {
    api<User | undefined>("/auth/me")
      .then((me) => {
        setUser(me ?? null);
        if (me) return reloadCart();
      })
      .catch(() => setUser((current) => current ?? null));
  }, [reloadCart]);

  const login = useCallback(
    async (email: string, password: string) => {
      const me = await api<User>("/auth/login", { method: "POST", body: { email, password } });
      setUser(me);
      await reloadCart().catch(() => {});
    },
    [reloadCart],
  );

  const logout = useCallback(async () => {
    await api("/auth/logout", { method: "POST" });
    setUser(null);
    setCart(undefined);
  }, []);

  const value = useMemo(
    () => ({ user, cart, setCart, login, logout, reloadCart }),
    [user, cart, login, logout, reloadCart],
  );
  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession must be used inside SessionProvider");
  return session;
}
