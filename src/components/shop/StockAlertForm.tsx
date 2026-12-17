"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { BellRing, CheckCircle2, Loader2 } from "lucide-react";
import { subscribeStockAlert } from "@/app/actions/stockAlert";

/** Tükenen seçenek için: stok gelince e-postayla haber ver */
export default function StockAlertForm({ listingId, variantId, label }: { listingId: string; variantId: string; label: string }) {
  const { data } = useSession();
  const [email, setEmail] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState("");
  const value = email ?? data?.user?.email ?? "";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setState("loading");
    const r = await subscribeStockAlert({ listingId, variantId, email: value });
    if (!r.ok) {
      setState("idle");
      return setError(r.error ?? "Kaydedilemedi.");
    }
    setState("done");
  };

  if (state === "done") {
    return (
      <p className="mt-6 flex items-center gap-2 rounded-2xl bg-olive-500/15 px-4 py-3 font-medium text-olive-700">
        <CheckCircle2 className="h-5 w-5 shrink-0" /> Tamam! {label} stoğa gelince {value} adresine haber vereceğiz.
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6 rounded-2xl border border-sand-300 bg-cream-50 p-4">
      <p className="flex items-center gap-2 font-semibold text-ink">
        <BellRing className="h-5 w-5 text-olive-700" /> {label} şu an tükendi
      </p>
      <p className="mt-1 text-sm text-muted">E-postanı bırak, stoğa gelince haber verelim.</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          value={value}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E-posta adresin"
          autoComplete="email"
          maxLength={120}
          aria-label="E-posta adresin"
          className="min-h-[48px] flex-1 rounded-full border border-sand-300 bg-cream-100 px-5 text-ink outline-none focus:border-olive-500"
        />
        <button type="submit" disabled={state === "loading"} className="flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-olive-700 px-6 font-semibold text-cream-50 disabled:opacity-60">
          {state === "loading" && <Loader2 className="h-4 w-4 animate-spin" />} Haber ver
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-terra-600">{error}</p>}
    </form>
  );
}
