"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, refreshSession, setSession, setSignedOutHandler, type Session } from "./api";
import type { User } from "./types";

type Auth = {
  status: "loading" | "signed-in" | "signed-out" | "unreachable";
  user: User | null;
  signIn: (path: "login" | "register", body: Record<string, string>) => Promise<void>;
  signOut: () => Promise<void>;
  retry: () => void;
};
const Context = createContext<Auth | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Auth["status"]>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [attempt, setAttempt] = useState(0);
  const router = useRouter();

  const apply = useCallback((session: Session | null) => {
    setSession(session);
    setUser(session?.user ?? null);
    setStatus(session ? "signed-in" : "signed-out");
  }, []);

  useEffect(() => {
    // the website chat is for visitors: it must not touch anyone's sign-in
    if (window.location.pathname.startsWith("/embed/")) return;
    setSignedOutHandler(() => apply(null));
    refreshSession().then(apply, () => setStatus("unreachable"));
  }, [apply, attempt]);

  const value = useMemo<Auth>(
    () => ({
      status,
      user,
      signIn: async (path, body) => apply(await api<Session>(`/auth/${path}`, { method: "POST", body })),
      signOut: async () => {
        await api("/auth/logout", { method: "POST" });
        apply(null);
        router.replace("/login");
      },
      retry: () => {
        setStatus("loading");
        setAttempt((n) => n + 1);
      },
    }),
    [status, user, apply, router],
  );
  return <Context value={value}>{children}</Context>;
}

export function useSession(): Auth {
  const auth = useContext(Context);
  if (!auth) throw new Error("useSession needs a SessionProvider");
  return auth;
}
