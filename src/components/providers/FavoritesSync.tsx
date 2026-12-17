"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useFavorites } from "@/store/favorites";
import { getMyFavorites, saveMyFavorites } from "@/app/actions/account";

/** Girişte hesaptaki favorilerle bu cihazdakileri birleştirir */
export default function FavoritesSync() {
  const { status, data } = useSession();
  const userId = data?.user?.id;

  useEffect(() => {
    if (status !== "authenticated" || !userId) return;
    let live = true;
    getMyFavorites()
      .then((remote) => {
        if (!live) return;
        const local = useFavorites.getState().ids;
        const merged = useFavorites.getState().merge(remote);
        if (merged.length !== remote.length || local.some((id) => !remote.includes(id))) {
          saveMyFavorites(merged).catch(() => {});
        }
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [status, userId]);

  return null;
}
