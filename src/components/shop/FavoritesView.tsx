"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useSession } from "next-auth/react";
import { Heart } from "lucide-react";
import { catalog } from "@/lib/catalog";
import { useFavorites } from "@/store/favorites";
import ProductCard from "@/components/shop/ProductCard";

const noopSubscribe = () => () => {};

export default function FavoritesView() {
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const ids = useFavorites((s) => s.ids);
  const { status } = useSession();
  // Yayından kalkan ürünler listede görünmez
  const list = mounted ? ids.map((id) => catalog.find((p) => p.id === id)).filter((p) => !!p) : [];

  return (
    <div className="mx-auto max-w-7xl">
      <h1 className="text-4xl text-olive-900 md:text-5xl">Favorilerim</h1>
      <p className="mt-2 text-muted">
        Beğendiğin ürünlerdeki kalbe dokun, burada saklansın.
        {status !== "authenticated" && mounted && (
          <>
            {" "}
            <Link href="/giris?next=/favorilerim" className="font-semibold text-olive-700 underline">Giriş yaparsan</Link> favorilerin her cihazda görünür.
          </>
        )}
      </p>

      {mounted && list.length === 0 && (
        <div className="mt-8 rounded-[2rem] border border-sand-300 bg-cream-50 p-10 text-center">
          <Heart className="mx-auto h-10 w-10 text-olive-700/50" />
          <p className="mt-3 text-muted">Henüz favori ürünün yok.</p>
          <Link href="/urunler" className="mt-5 inline-block rounded-full bg-olive-700 px-6 py-3 font-semibold text-cream-50">Ürünlere göz at</Link>
        </div>
      )}

      {list.length > 0 && (
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
