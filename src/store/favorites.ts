import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Favori ürünler tarayıcıda saklanır; giriş yapılmışsa hesaba da kaydedilir (başka cihazda da görünür) */
type FavState = {
  ids: string[];
  toggle: (id: string) => string[];
  merge: (ids: string[]) => string[];
};

const MAX = 200;

export const useFavorites = create<FavState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const cur = get().ids;
        const next = cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur].slice(0, MAX);
        set({ ids: next });
        return next;
      },
      merge: (ids) => {
        const next = [...new Set([...get().ids, ...ids])].slice(0, MAX);
        set({ ids: next });
        return next;
      },
    }),
    { name: "bp-favorites" }
  )
);
