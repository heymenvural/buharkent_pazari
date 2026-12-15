"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

// Karşılama penceresi sadece ana sayfada ve daha önce görmemiş ziyaretçiler için ayrıca indirilir
const WelcomeModal = dynamic(() => import("./WelcomeModal"), { ssr: false });

export const WELCOME_KEY = "bp-welcome-seen";
const noop = () => () => {};
const seenBefore = () => {
  try {
    return localStorage.getItem(WELCOME_KEY) === "1";
  } catch {
    return true;
  }
};

export default function WelcomeModalLazy() {
  const seen = useSyncExternalStore(noop, seenBefore, () => true);
  return usePathname() === "/" && !seen ? <WelcomeModal /> : null;
}
