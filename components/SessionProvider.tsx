"use client";

// components/SessionProvider.tsx — sesión global (usuario / invitado) vía Context.
// La sesión se hidrata desde localStorage en useEffect (estado inicial neutro),
// nunca durante el render del servidor, para no romper la hidratación.

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "@/lib/types";
import { clearUser, getUser, setUser as persistUser } from "@/lib/storage";

interface SessionContextValue {
  user: User | null;
  signIn: (user: User) => void;
  signOut: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Hidratación en cliente: leemos av_user tras el primer render.
  useEffect(() => {
    setUser(getUser());
  }, []);

  const signIn = useCallback((u: User) => {
    setUser(u);
    persistUser(u);
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    clearUser();
  }, []);

  return (
    <SessionContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession debe usarse dentro de <SessionProvider>");
  }
  return ctx;
}
