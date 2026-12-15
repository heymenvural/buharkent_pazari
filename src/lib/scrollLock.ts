"use client";

import { useEffect } from "react";

// Açık pencere (menü, sepet, filtre) varken sayfanın arkada kaymasını durdurur.
// Birden fazla pencere aynı anda açık olabilir; sayaç sonuncusu kapanınca kilidi açar.
let locks = 0;

function apply() {
  const el = document.documentElement;
  if (locks > 0) {
    // Kaydırma çubuğu kaybolunca sayfa yana kaymasın
    const gap = window.innerWidth - el.clientWidth;
    el.style.overflow = "hidden";
    if (gap > 0) el.style.paddingRight = `${gap}px`;
  } else {
    el.style.overflow = "";
    el.style.paddingRight = "";
  }
}

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    locks++;
    apply();
    return () => {
      locks = Math.max(0, locks - 1);
      apply();
    };
  }, [active]);
}
