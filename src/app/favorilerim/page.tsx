import type { Metadata } from "next";
import FavoritesView from "@/components/shop/FavoritesView";

export const metadata: Metadata = { title: "Favorilerim", robots: { index: false } };

export default function FavoritesPage() {
  return (
    <main className="px-4 pb-20 md:px-8 pt-page">
      <FavoritesView />
    </main>
  );
}
