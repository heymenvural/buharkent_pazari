"use client";

import { useSyncExternalStore } from "react";
import { useSession } from "next-auth/react";
import { Heart } from "lucide-react";
import { useFavorites } from "@/store/favorites";
import { saveMyFavorites } from "@/app/actions/account";

const noopSubscribe = () => () => {};

export default function FavoriteButton({ productId, name, className = "", withLabel = false }: { productId: string; name: string; className?: string; withLabel?: boolean }) {
  const { status } = useSession();
  // Favoriler tarayıcıda saklanır: sunucuda hep boş görünür, tarayıcıda doğru hali gelir
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const on = useFavorites((s) => s.ids.includes(productId)) && mounted;
  const toggle = useFavorites((s) => s.toggle);

  const click = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = toggle(productId);
    if (status === "authenticated") saveMyFavorites(next).catch(() => {});
  };

  return (
    <button
      type="button"
      onClick={click}
      aria-pressed={on}
      aria-label={on ? `${name} favorilerden çıkar` : `${name} favorilere ekle`}
      title={on ? "Favorilerden çıkar" : "Favorilere ekle"}
      className={`flex items-center justify-center gap-1.5 ${className}`}
    >
      <Heart className={`h-5 w-5 ${on ? "fill-terra-500 text-terra-500" : "text-olive-900"}`} />
      {withLabel && <span className="text-sm font-semibold text-olive-900">{on ? "Favorilerde" : "Favorilere ekle"}</span>}
    </button>
  );
}
