import Link from "next/link";
import { ArrowRight, BadgeCheck, HandCoins, Truck } from "lucide-react";

const points = [
  { icon: HandCoins, text: "Komisyon yok, ödeme doğrudan üreticiye" },
  { icon: BadgeCheck, text: "Belgeleri dernekçe kontrol edilen üreticiler" },
  { icon: Truck, text: "Kargo ve sipariş durumu tek sayfada" },
];

/** Ana sayfa girişi: tek mesaj, tek ana eylem */
export default function Hero() {
  return (
    <section className="rounded-3xl border border-sand-300 bg-cream-50 px-6 py-8 md:px-12 md:py-12">
      <p className="text-sm font-semibold text-olive-700">Buharkent Yerel Eylem Grubu Derneği</p>
      <h1 className="mt-2 max-w-2xl text-3xl leading-tight text-olive-900 md:text-5xl">Buharkent&apos;in üreticilerinden doğrudan sofrana</h1>
      <p className="mt-3 max-w-xl text-lg text-muted">İncir, zeytinyağı, bal ve el emeği ürünler, aracısız.</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href="/urunler" className="inline-flex items-center justify-center gap-2 rounded-full bg-olive-700 px-7 py-3.5 font-semibold text-cream-50 hover:bg-olive-900">
          Ürünlere göz at <ArrowRight className="h-5 w-5" />
        </Link>
        <Link href="/ureticiler" className="inline-flex items-center justify-center rounded-full border border-sand-400 px-7 py-3.5 font-semibold text-olive-900 hover:border-olive-700">
          Üreticileri tanı
        </Link>
      </div>
      <ul className="mt-8 grid gap-3 border-t border-sand-300 pt-6 text-[15px] text-muted md:grid-cols-3">
        {points.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2.5">
            <Icon className="h-5 w-5 shrink-0 text-olive-700" /> {text}
          </li>
        ))}
      </ul>
    </section>
  );
}
