import Link from "next/link";
import { ArrowRight, Footprints } from "lucide-react";

/** Ana sayfada Canlı Pazar'a sade bir davet */
export default function LiveMarketCta() {
  return (
    <Link
      href="/canli-pazar"
      className="flex items-center gap-4 rounded-2xl border border-sand-300 bg-cream-50 p-4 transition-colors hover:border-olive-500 md:px-6"
    >
      <Footprints className="h-6 w-6 shrink-0 text-olive-700" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">Canlı Pazar: pazarı 3D gezerek alışveriş yap</span>
        <span className="block text-sm text-muted">Tezgâhları dolaş, ürünlere yakından bak.</span>
      </span>
      <ArrowRight className="h-5 w-5 shrink-0 text-olive-700" />
    </Link>
  );
}
