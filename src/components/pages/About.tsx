"use client";

import Link from "next/link";
import { ArrowRight, Eye, HandCoins, Leaf, Users } from "lucide-react";
import Counter from "@/components/ui/Counter";
import Story from "@/components/home/Story";
import PresidentNote from "@/components/pages/PresidentNote";
import { catalog, categories, sellers } from "@/lib/catalog";

const values = [
  { icon: HandCoins, title: "Adil kazanç", text: "Aracı yok; emeğin karşılığı doğrudan üreticiye gider." },
  { icon: Leaf, title: "Doğallık", text: "Katkısız, mevsiminde, geleneksel yöntemlerle üretim." },
  { icon: Eye, title: "Şeffaflık", text: "Her ürünün üreticisini, köyünü ve üretim bilgisini görürsün." },
  { icon: Users, title: "Yerel kalkınma", text: "Kadınların ve gençlerin kırsalda kalıp kazanmasını destekler." },
];

export default function About() {
  const stats = [
    { to: sellers.length, label: "Doğrulanmış üretici" },
    { to: sellers.filter((s) => s.type === "Kadın Girişimci").length, label: "Kadın girişimci" },
    { to: catalog.length, label: "Yerel ürün" },
    { to: categories.length, label: "Kategori" },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-20 md:space-y-28">
      {/* Giriş */}
      <section>
        <span className="text-xs font-semibold text-olive-700">Hakkımızda</span>
        <h1 className="mt-3 max-w-4xl text-4xl leading-tight text-olive-900 md:text-6xl">Buharkent&apos;in emeği, tek pazarda</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
          Buharkent Pazarı, Buharkent&apos;te üreten kadın girişimcilerin ve genç çiftçilerin ürünlerini aracısız olarak
          tüm Türkiye&apos;ye ulaştırmak için kurulan yerel bir dijital pazar yeridir.
        </p>

        <div className="mt-12 grid grid-cols-2 gap-y-8 border-y border-sand-300 py-8 md:grid-cols-4 md:py-10">
          {stats.map((s, i) => (
            <div key={s.label} className={`px-2 md:px-6 ${i > 0 ? "md:border-l md:border-sand-300" : ""}`}>
              <div className="font-display text-5xl text-olive-900 md:text-6xl">
                <Counter to={s.to} />
              </div>
              <div className="mt-2 text-sm text-muted">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <PresidentNote />

      <Story />

      {/* Dernek */}
      <section className="grid gap-8 rounded-[2rem] border border-sand-300 bg-cream-50 p-7 text-ink md:p-14 lg:grid-cols-2 lg:gap-16">
        <div>
          <span className="text-xs font-semibold text-olive-700">Biz kimiz?</span>
          <h2 className="mt-3 text-4xl leading-tight md:text-5xl">
            Buharkent Yerel <span className="italic">Eylem Grubu</span>
          </h2>
        </div>
        <div className="space-y-4 leading-relaxed text-muted">
          <p>
            Buharkent Yerel Eylem Grubu Derneği (BUHARYEG), kırsal kalkınmayı yerel ortaklıklarla destekleyen bir
            dernektir. IPARD III programının LEADER yaklaşımıyla, yerel halkın kendi kalkınma önceliklerini belirlemesini
            ve hayata geçirmesini hedefler.
          </p>
          <p>
            Buharkent Pazarı bu vizyonun bir parçası olarak, ilçemizdeki üreticilerin dijital dünyada güçlü bir şekilde
            yer almasını, ürünlerini adil fiyatla satmasını ve kırsalda kalarak kazanç elde etmesini amaçlar.
          </p>
        </div>
      </section>

      {/* Değerler */}
      <section>
        <h2 className="text-3xl text-olive-900 md:text-5xl">Değerlerimiz</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => {
            const Icon = v.icon;
            return (
              <div
                key={v.title}
                className="rounded-[1.75rem] border border-sand-300 bg-cream-50 p-6"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-olive-700/10 text-olive-700">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-2xl text-olive-900">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{v.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Çağrı */}
      <section className="flex flex-col items-center text-center">
        <h2 className="max-w-2xl text-4xl leading-tight text-olive-900 md:text-5xl">
          Buharkent&apos;in lezzetleri bir tık uzağında.
        </h2>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/urunler" className="group inline-flex items-center justify-center gap-2 rounded-full bg-olive-700 px-7 py-4 font-semibold text-cream-50 transition-colors hover:bg-olive-900">
            Alışverişe başla <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link href="/uretici-ol" className="inline-flex items-center justify-center rounded-full border border-olive-700 px-7 py-4 font-semibold text-olive-700 transition-colors hover:bg-olive-700 hover:text-cream-50">
            Üretici ol
          </Link>
        </div>
      </section>
    </div>
  );
}