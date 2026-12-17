"use client";

import { SessionProvider } from "next-auth/react";
import FavoritesSync from "@/components/providers/FavoritesSync";

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <FavoritesSync />
      {children}
    </SessionProvider>
  );
}