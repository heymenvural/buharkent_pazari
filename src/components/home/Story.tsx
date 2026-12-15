import { HandHeart, PackageCheck, Sprout, Utensils } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const steps: { no: string; title: string; text: string; icon: LucideIcon }[] = [
  { no: "1", title: "Toprak", text: "Büyük Menderes vadisinin bereketli topraklarında, her ürün kendi mevsiminde yetişir.", icon: Sprout },
  { no: "2", title: "Emek", text: "Buharkent'in kadın girişimcileri ve genç çiftçileri her ürünü kendi elleriyle hasat eder.", icon: HandHeart },
  { no: "3", title: "Özen", text: "Katkı maddesi olmadan, geleneksel yöntemlerle kurutulur, sıkılır ve kavanozlanır.", icon: PackageCheck },
  { no: "4", title: "Sofra", text: "Aracı olmadan, üreticisinden doğrudan ve taze olarak kapınıza ulaşır.", icon: Utensils },
];

export default function Story() {
  return (
    <section id="hikaye">
      <span className="text-sm font-semibold text-olive-700">Hikâyemiz</span>
      <h2 className="mt-2 text-3xl leading-tight text-olive-900 md:text-5xl">Tarladan sofraya, dört adımda</h2>

      <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <li key={s.no} className="rounded-[1.75rem] border border-sand-300 bg-cream-50 p-6">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-olive-700/10 text-olive-700">
                <Icon className="h-6 w-6" />
              </span>
              <p className="mt-5 text-sm font-semibold text-muted">{s.no}. adım</p>
              <h3 className="mt-1 text-2xl text-olive-900">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
