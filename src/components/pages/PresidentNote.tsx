import Image from "next/image";

/** Dernek başkanının karşılama mesajı (Hakkımızda sayfasında) */
export default function PresidentNote() {
  return (
    <section className="grid overflow-hidden rounded-[2rem] border border-sand-300 bg-cream-50 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="relative h-72 md:h-auto md:min-h-[420px]">
        <Image
          src="/karsilama.webp"
          alt="BUHARYEG Yönetim Kurulu Başkanı Mehmet Erol"
          fill
          sizes="(max-width: 768px) 100vw, 40vw"
          className="object-cover object-[center_22%]"
        />
      </div>
      <div className="flex flex-col justify-center p-6 md:p-10">
        <Image src="/buharyeg-logo.png" alt="BUHARYEG" width={140} height={58} className="h-10 w-auto object-contain object-left" />
        <h2 className="mt-5 text-3xl leading-tight text-olive-900 md:text-4xl">Buharkent Pazarı&apos;na hoş geldiniz</h2>
        <div className="mt-4 space-y-3 leading-relaxed text-muted">
          <p>Bölgemizin kadın girişimcileri ve genç çiftçileri, emekle ürettiklerini artık aracısız olarak sofranıza ulaştırıyor.</p>
          <p>
            Buharkent Pazarı ile yerel üreticimizin emeğini hak ettiği değerle buluşturmayı ve halkımızın kalkınmasına destek olmayı
            amaçladık. Her siparişiniz, bir üreticimizin yüzünü güldürüyor.
          </p>
        </div>
        <div className="mt-6 border-l-4 border-olive-700 pl-4">
          <p className="font-display text-lg text-olive-900">Mehmet Erol</p>
          <p className="text-sm text-muted">BUHARYEG Yönetim Kurulu Başkanı</p>
        </div>
      </div>
    </section>
  );
}
