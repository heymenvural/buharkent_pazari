import { ArrowDown, Check } from "lucide-react";

const benefits = [
  "Kolay ve hızlı mağaza açılışı",
  "Ürünlerin tüm Türkiye'ye ulaşsın",
  "Fiyatını ve kargonu sen belirle",
  "Dernekten eğitim ve tanıtım desteği",
];

const steps = [
  { no: "1", title: "Başvur", text: "Formu doldur, ürettiğin ürünleri anlat." },
  { no: "2", title: "Onaylan", text: "Ekibimiz seninle iletişime geçip mağazanı açar." },
  { no: "3", title: "Satışa başla", text: "Ürünlerini yükle, siparişlerini panelden yönet." },
];

export default function SellerCta() {
  return (
    <section className="rounded-[2rem] border border-sand-300 bg-cream-50 px-6 py-10 md:px-12 md:py-14">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <span className="text-sm font-semibold text-olive-700">Üretici Ol</span>
          <h1 className="mt-3 text-4xl leading-tight text-olive-900 md:text-5xl">
            Buharkent&apos;te üretiyorsan, sıra sende.
          </h1>

          <ul className="mt-6 space-y-3">
            {benefits.map((b) => (
              <li key={b} className="flex items-center gap-3 text-base text-ink md:text-lg">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-olive-700 text-cream-50">
                  <Check className="h-3.5 w-3.5" />
                </span>
                {b}
              </li>
            ))}
          </ul>

          <a
            href="#basvuru"
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-olive-700 px-7 py-4 font-semibold text-cream-50 transition-colors hover:bg-olive-900"
          >
            Hemen başvur
            <ArrowDown className="h-5 w-5" />
          </a>
        </div>

        <ol className="flex flex-col justify-center gap-3">
          {steps.map((s) => (
            <li key={s.no} className="flex items-start gap-4 rounded-2xl bg-cream-100 p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-olive-700/10 font-display text-xl text-olive-700">
                {s.no}
              </span>
              <div>
                <h3 className="text-xl text-olive-900">{s.title}</h3>
                <p className="mt-0.5 text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
