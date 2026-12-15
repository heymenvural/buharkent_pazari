"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useUI } from "@/store/ui";

// Sepet paneli ilk açılışta yüklenir; açılmadıkça sayfaya ek kod getirmez
const CartDrawer = dynamic(() => import("./CartDrawer"), { ssr: false });

export default function CartDrawerLazy() {
  const open = useUI((s) => s.cartOpen);
  const [used, setUsed] = useState(false);
  if (open && !used) setUsed(true);
  return used ? <CartDrawer /> : null;
}
