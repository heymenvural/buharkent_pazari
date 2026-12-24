"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle, ArrowRight, Banknote, Boxes, Camera, CheckCircle2, MessageCircle, Clock, ExternalLink, FileCheck2, Landmark, Loader2, LogOut,
  MessageSquare, Package, Pencil, Plus, Receipt, Save, Store, Truck, XCircle,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { setListingActive, setVariantStock, updateShop } from "@/app/actions/seller";
import { replyToReview } from "@/app/actions/review";
import HelpButton from "@/components/seller/HelpButton";
import ShareButton from "@/components/shop/ShareButton";
import PushToggle from "@/components/seller/PushToggle";
import { formatPrice } from "@/lib/catalog";
import { SingleImage } from "@/components/seller/ImageUploader";
import SellerOrders from "@/components/orders/SellerOrders";
import type { OrderView } from "@/lib/data/orders.server";
import { LOW_STOCK } from "@/lib/orders";

export type PanelListing = {
  id: string;
  productName: string;
  image?: string;
  status: "active" | "paused" | "pending" | "rejected";
  locked: boolean;
  adminNote?: string;
  minPrice: number;
  stock: number;
  variants: string[];
  stocks: { id: string; label: string; stock: number }[];
};

export type PanelShop = {
  name: string;
  slug?: string;
  shopName: string;
  tagline: string;
  story: string;
  avatar: string;
  cover: string;
  freeShippingOver: string;
  cod: boolean;
  ask: boolean;
  phone: string;
};

const statusChip = {
  active: { label: "Satışta", cls: "bg-olive-500/20 text-olive-700", icon: CheckCircle2 },
  paused: { label: "Durduruldu", cls: "bg-sand-300 text-olive-900", icon: Clock },
  pending: { label: "Onay bekliyor", cls: "bg-[#e0a84a]/20 text-[#7a4f10]", icon: Clock },
  rejected: { label: "Düzeltme gerekli", cls: "bg-terra-500/15 text-terra-600", icon: XCircle },
};

const inputCls = (err?: string) =>
  `w-full rounded-2xl border-2 bg-cream-50 px-4 py-3 text-base text-ink outline-none transition-colors focus:border-olive-500 ${err ? "border-terra-500" : "border-sand-300"}`;

/** Formu açmadan stok güncelleme: her seçenek için büyük - / + butonları */
function StockEditor({ l, onDone }: { l: PanelListing; onDone: () => void }) {
  const router = useRouter();
  const [vals, setVals] = useState(() => Object.fromEntries(l.stocks.map((v) => [v.id, String(v.stock)])));
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");

  const save = () =>
    start(async () => {
      setErr("");
      for (const v of l.stocks) {
        const n = Number(vals[v.id]);
        if (n === v.stock) continue;
        const res = await setVariantStock(l.id, v.id, n);
        if (!res.ok) return setErr(res.errors?.form ?? "Kaydedilemedi.");
      }
      router.refresh();
      onDone();
    });

  const step = (id: string, d: number) => setVals((x) => ({ ...x, [id]: String(Math.max(0, (Number(x[id]) || 0) + d)) }));

  return (
    <div className="mt-3 space-y-2 rounded-2xl bg-cream-100 p-3">
      {l.stocks.map((v) => (
        <div key={v.id} className="flex items-center gap-2">
          <span className="min-w-0 flex-1 font-semibold text-ink">{v.label}</span>
          <button type="button" onClick={() => step(v.id, -1)} aria-label={`${v.label} stok azalt`} className="grid h-11 w-11 place-items-center rounded-full border-2 border-sand-400 text-xl font-bold text-olive-900">−</button>
          <input
            inputMode="numeric"
            value={vals[v.id]}
            onChange={(e) => setVals((x) => ({ ...x, [v.id]: e.target.value.replace(/\D/g, "").slice(0, 6) }))}
            aria-label={`${v.label} stok`}
            className="h-11 w-20 rounded-xl border-2 border-sand-300 bg-cream-50 text-center text-lg font-semibold outline-none focus:border-olive-500"
          />
          <button type="button" onClick={() => step(v.id, 1)} aria-label={`${v.label} stok artır`} className="grid h-11 w-11 place-items-center rounded-full border-2 border-sand-400 text-xl font-bold text-olive-900">+</button>
        </div>
      ))}
      {err && <p className="text-sm text-terra-600">{err}</p>}
      <div className="flex gap-2 pt-1">
        <button onClick={save} disabled={pending} className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-olive-700 font-semibold text-cream-50 disabled:opacity-60">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Stoğu kaydet
        </button>
        <button onClick={onDone} className="min-h-[44px] rounded-full px-4 font-semibold text-muted">Vazgeç</button>
      </div>
    </div>
  );
}

function ListingCard({ l }: { l: PanelListing }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  const c = statusChip[l.locked ? "rejected" : l.status];
  const Icon = c.icon;
  const canToggle = !l.locked && (l.status === "active" || l.status === "paused");
  const [stockOpen, setStockOpen] = useState(false);
  const soldOut = l.stock === 0;

  const toggle = () =>
    start(async () => {
      setErr("");
      const res = await setListingActive(l.id, l.status !== "active");
      if (!res.ok) return setErr(res.errors?.form ?? "İşlem başarısız.");
      router.refresh();
    });

  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-sand-300 bg-cream-50 p-4 sm:flex-row sm:items-start">
      <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-2xl bg-sand-300 sm:h-20 sm:w-20">
        {l.image ? <Image src={l.image} alt="" fill sizes="(max-width: 640px) 100vw, 80px" className="object-cover" /> : <Package className="absolute inset-0 m-auto h-8 w-8 text-olive-700/40" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-lg font-semibold text-ink">{l.productName}</p>
          <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${c.cls}`}>
            <Icon className="h-3.5 w-3.5" /> {l.locked ? "Yönetim kaldırdı" : c.label}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted">
          {l.variants.join(" · ")} · {formatPrice(l.minPrice)}&apos;den başlayan · stok {l.stock}
        </p>
        {soldOut && !l.locked && (
          <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-terra-600">
            <AlertTriangle className="h-4 w-4" /> Stok bitti: müşteriler bu ürünü şu an alamıyor
          </p>
        )}
        {!soldOut && !l.locked && l.stocks.some((v) => v.stock > 0 && v.stock <= LOW_STOCK) && (
          <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#7a4f10]">
            <AlertTriangle className="h-4 w-4" /> Stok azaldı:{" "}
            {l.stocks.filter((v) => v.stock > 0 && v.stock <= LOW_STOCK).map((v) => `${v.label} (${v.stock})`).join(", ")}
          </p>
        )}
        {l.status === "rejected" && l.adminNote && <p className="mt-1 text-sm text-terra-600">Not: {l.adminNote}</p>}
        {err && <p className="mt-1 text-sm text-terra-600">{err}</p>}
        {stockOpen && <StockEditor l={l} onDone={() => setStockOpen(false)} />}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col sm:items-stretch">
        {!l.locked && !stockOpen && (
          <button onClick={() => setStockOpen(true)} className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border-2 border-olive-700 px-4 text-sm font-semibold text-olive-700">
            <Boxes className="h-4 w-4" /> Stok güncelle
          </button>
        )}
        {canToggle && (
          <button onClick={toggle} disabled={pending} className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border-2 border-sand-400 px-4 text-sm font-semibold text-olive-900 disabled:opacity-60">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />} {l.status === "active" ? "Satışı durdur" : "Satışa aç"}
          </button>
        )}
        {!l.locked && (
          <Link href={`/panel/urun/${l.id}`} className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-olive-700 px-4 text-sm font-semibold text-cream-50 hover:bg-olive-900">
            <Pencil className="h-4 w-4" /> Düzenle
          </Link>
        )}
      </div>
    </div>
  );
}

function ShopForm({ shop }: { shop: PanelShop }) {
  const router = useRouter();
  const [f, setF] = useState(shop);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();

  const set = <K extends keyof PanelShop>(k: K, v: PanelShop[K]) => {
    setF((x) => ({ ...x, [k]: v }));
    setErrors({});
    setSaved(false);
  };

  const save = () =>
    start(async () => {
      const n = Number(f.freeShippingOver.replace(",", "."));
      const res = await updateShop({
        shopName: f.shopName,
        tagline: f.tagline,
        story: f.story,
        avatar: f.avatar,
        cover: f.cover,
        freeShippingOver: f.freeShippingOver.trim() && Number.isFinite(n) ? n : null,
        codEnabled: f.cod,
        askEnabled: f.ask,
      });
      if (!res.ok) return setErrors(res.errors ?? { form: "Bir sorun oluştu." });
      setSaved(true);
      router.refresh();
    });

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] bg-cream-50 p-5 shadow-soft md:p-7">
        <h2 className="text-xl font-semibold text-olive-900">Fotoğraflar</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-semibold text-ink">Profil fotoğrafı veya logo</p>
            <SingleImage value={f.avatar} onChange={(v) => set("avatar", v)} label="Fotoğraf" round />
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-ink">Kapak fotoğrafı (bahçen, atölyen...)</p>
            <SingleImage value={f.cover} onChange={(v) => set("cover", v)} label="Kapak" />
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-[2rem] bg-cream-50 p-5 shadow-soft md:p-7">
        <h2 className="text-xl font-semibold text-olive-900">Mağaza bilgileri</h2>
        <label className="block">
          <span className="mb-1.5 block font-semibold text-ink">Mağaza adı</span>
          <input value={f.shopName} maxLength={80} onChange={(e) => set("shopName", e.target.value)} placeholder="Örn: Ayşe Teyze'nin Bahçesi" className={inputCls(errors.shopName)} />
          {errors.shopName && <span className="text-sm text-terra-600">{errors.shopName}</span>}
        </label>
        <label className="block">
          <span className="mb-1.5 block font-semibold text-ink">Kısa slogan <span className="font-normal text-muted">(isteğe bağlı)</span></span>
          <input value={f.tagline} maxLength={160} onChange={(e) => set("tagline", e.target.value)} placeholder="Örn: Annemden öğrendiğim usulle, güneşte kurutulmuş incir" className={inputCls(errors.tagline)} />
        </label>
        <label className="block">
          <span className="mb-1.5 block font-semibold text-ink">Hikâyen</span>
          <textarea rows={7} maxLength={3000} value={f.story} onChange={(e) => set("story", e.target.value)} className={`${inputCls(errors.story)} resize-none`} />
          <span className="block text-xs text-muted">Paragrafları boş bir satırla ayırabilirsin. {f.story.length}/3000</span>
          {errors.story && <span className="text-sm text-terra-600">{errors.story}</span>}
        </label>
      </section>

      <section className="rounded-[2rem] bg-cream-50 p-5 shadow-soft md:p-7">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-olive-900"><Truck className="h-5 w-5" /> Kargo kampanyası</h2>
        <p className="mt-1 text-sm text-muted">Müşteri senden bu tutar ve üzerinde alışveriş yaparsa kargo ücretsiz olur. İstemiyorsan boş bırak.</p>
        <label className="mt-4 block sm:w-1/2">
          <span className="mb-1.5 block font-semibold text-ink">Ücretsiz kargo sınırı (₺)</span>
          <input inputMode="decimal" value={f.freeShippingOver} onChange={(e) => set("freeShippingOver", e.target.value)} placeholder="Örn: 750" className={inputCls(errors.freeShippingOver)} />
        </label>
      </section>

      <section className="rounded-[2rem] bg-cream-50 p-5 shadow-soft md:p-7">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-olive-900"><Banknote className="h-5 w-5" /> Kapıda ödeme</h2>
        <label className="mt-3 flex cursor-pointer items-start gap-3">
          <input type="checkbox" checked={f.cod} onChange={(e) => set("cod", e.target.checked)} className="mt-1 h-6 w-6 shrink-0 accent-[#4a5627]" />
          <span className="text-ink/80">
            <b className="text-ink">Kapıda ödeme kabul ediyorum.</b> Sadece çalıştığın kargo firması tahsilatlı gönderim yapıyorsa işaretle; tahsil edilen para kargo firması üzerinden sana gelir.
          </span>
        </label>
      </section>

      <section className="rounded-[2rem] bg-cream-50 p-5 shadow-soft md:p-7">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-olive-900"><MessageCircle className="h-5 w-5" /> Üreticiye sor</h2>
        <label className="mt-3 flex cursor-pointer items-start gap-3">
          <input type="checkbox" checked={f.ask} onChange={(e) => set("ask", e.target.checked)} className="mt-1 h-6 w-6 shrink-0 accent-[#4a5627]" />
          <span className="text-ink/80">
            <b className="text-ink">Müşteriler bana WhatsApp&apos;tan soru sorabilsin.</b> Ürünlerinde ve mağazanda &quot;Üreticiye sor&quot; butonu görünür. Bu buton {f.phone} numaranı müşteriye gösterir.
          </span>
        </label>
      </section>

      {errors.form && <p className="rounded-2xl bg-terra-500/10 px-4 py-3 font-medium text-terra-600">{errors.form}</p>}
      <button onClick={save} disabled={pending} className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full bg-olive-700 text-lg font-semibold text-cream-50 hover:bg-olive-900 disabled:opacity-60">
        {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : saved ? <CheckCircle2 className="h-5 w-5" /> : <Save className="h-5 w-5" />} {saved ? "Kaydedildi" : "Kaydet"}
      </button>
    </div>
  );
}

type Tab = "siparisler" | "urunler" | "magaza";

type Todo = { icon: typeof Receipt; text: string; hint: string; tab: Tab; urgent?: boolean };

/** Panelin en üstünde: bugün ne yapması gerektiğini sade cümlelerle söyler */
export type PanelReview = { id: string; productName: string; name: string; rating: number; text: string; date: string; reply: string };

/** Müşteri yorumları ve üreticinin cevabı */
function ReviewReplies({ reviews }: { reviews: PanelReview[] }) {
  if (!reviews.length) return null;
  return (
    <section className="mt-6 rounded-3xl border border-sand-300 bg-cream-50 p-4 md:p-6">
      <h2 className="text-xl font-semibold text-olive-900">Müşteri yorumları</h2>
      <p className="mt-1 text-sm text-muted">Kısa bir teşekkür ya da açıklama yazarsan ürün sayfasında yorumun altında görünür.</p>
      <ul className="mt-4 space-y-3">
        {reviews.map((r) => (
          <ReviewReply key={r.id} r={r} />
        ))}
      </ul>
    </section>
  );
}

function ReviewReply({ r }: { r: PanelReview }) {
  const router = useRouter();
  const [text, setText] = useState(r.reply);
  const [editing, setEditing] = useState(!r.reply);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();

  const save = () =>
    start(async () => {
      setErr("");
      const res = await replyToReview(r.id, text);
      if (!res.ok) return setErr(res.error ?? "Kaydedilemedi.");
      setEditing(false);
      router.refresh();
    });

  return (
    <li className="rounded-2xl bg-cream-100 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-ink">
          {r.name} <span className="font-normal text-terra-500">{"★".repeat(r.rating)}</span>
        </span>
        <span className="text-xs text-muted">{r.productName} · {r.date}</span>
      </div>
      <p className="mt-1.5 text-ink/80">{r.text}</p>
      {editing ? (
        <div className="mt-3">
          <textarea
            rows={2}
            value={text}
            maxLength={500}
            onChange={(e) => setText(e.target.value)}
            placeholder="Örn: Teşekkür ederiz, afiyet olsun!"
            aria-label="Cevabın"
            className="w-full resize-none rounded-2xl border border-sand-300 bg-cream-50 px-4 py-3 text-ink outline-none focus:border-olive-500"
          />
          {err && <p className="mt-1 text-sm text-terra-600">{err}</p>}
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={save} disabled={pending || !text.trim()} className="flex min-h-[44px] items-center gap-2 rounded-full bg-olive-700 px-5 font-semibold text-cream-50 disabled:opacity-50">
              {pending && <Loader2 className="h-4 w-4 animate-spin" />} Cevabı gönder
            </button>
            {r.reply && (
              <button type="button" onClick={() => { setText(r.reply); setEditing(false); }} className="min-h-[44px] rounded-full px-5 font-semibold text-muted hover:bg-cream-200">
                Vazgeç
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-3 rounded-xl border-l-4 border-olive-700 bg-cream-50 px-3 py-2 text-sm">
          <span className="font-semibold text-olive-700">Senin cevabın</span>
          <p className="mt-0.5 text-ink/80">{r.reply}</p>
          <div className="mt-1 flex gap-3">
            <button type="button" onClick={() => setEditing(true)} className="font-semibold text-olive-700 hover:underline">Düzenle</button>
            <button
              type="button"
              onClick={() => {
                if (!confirm("Cevabın silinsin mi?")) return;
                start(async () => {
                  await replyToReview(r.id, "");
                  setText("");
                  setEditing(true);
                  router.refresh();
                });
              }}
              className="font-semibold text-terra-600 hover:underline"
            >
              Sil
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

function TodoList({ orders, listings, shop, unanswered, onGo }: { orders: OrderView[]; listings: PanelListing[]; shop: PanelShop; unanswered: number; onGo: (t: Tab) => void }) {
  const count = (st: string) => orders.filter((o) => o.parts[0].status === st).length;
  const waiting = count("pending_payment");
  const preparing = count("preparing");
  const shipped = count("shipped");
  const rejected = listings.filter((l) => l.status === "rejected" && !l.locked).length;
  const soldOut = listings.filter((l) => l.status === "active" && l.stock === 0).length;
  const lowStock = listings.filter((l) => l.status === "active" && l.stock > 0 && l.stocks.some((v) => v.stock > 0 && v.stock <= LOW_STOCK)).length;

  const todos: Todo[] = [];
  if (preparing) todos.push({ icon: Package, text: `${preparing} paket hazırlanıp kargoya verilecek`, hint: "Kargoya verince “Kargoya verdim” butonuna bas.", tab: "siparisler", urgent: true });
  if (waiting) todos.push({ icon: Landmark, text: `${waiting} sipariş için ödeme bekleniyor`, hint: "Banka hesabını kontrol et. Para geldiyse “Ödeme geldi” butonuna bas.", tab: "siparisler", urgent: true });
  if (shipped) todos.push({ icon: Truck, text: `${shipped} paket kargoda`, hint: "Müşteriye ulaşınca “Teslim edildi” butonuna bas.", tab: "siparisler" });
  if (rejected) todos.push({ icon: AlertTriangle, text: `${rejected} ürünün düzeltilmesi gerekiyor`, hint: "Ürünlerim bölümünde yönetimin notunu oku ve düzenle.", tab: "urunler", urgent: true });
  if (soldOut) todos.push({ icon: Boxes, text: `${soldOut} ürünün stoğu bitti`, hint: "Elinde varsa “Stok güncelle” ile sayıyı artır.", tab: "urunler" });
  if (lowStock) todos.push({ icon: Boxes, text: `${lowStock} ürünün stoğu azaldı (${LOW_STOCK} veya daha az)`, hint: "Elinde varsa şimdiden “Stok güncelle” ile artır, ürün tükenmesin.", tab: "urunler" });
  if (unanswered) todos.push({ icon: MessageSquare, text: `${unanswered} müşteri yorumu cevap bekliyor`, hint: "Ürünlerim bölümünün en altında kısa bir teşekkür yazabilirsin.", tab: "urunler" });
  if (!listings.length) todos.push({ icon: Plus, text: "İlk ürününü ekle", hint: "Ürünlerim bölümünde “Yeni ürün ekle” butonuna bas.", tab: "urunler", urgent: true });
  if (!shop.avatar) todos.push({ icon: Camera, text: "Mağazana bir fotoğraf ekle", hint: "Yüzünün ya da bahçenin fotoğrafı müşteriye güven verir.", tab: "magaza" });

  return (
    <section className="mt-6 rounded-3xl border border-sand-300 bg-cream-50 p-4 md:p-6">
      <h2 className="text-xl font-semibold text-olive-900">Yapılacaklar</h2>
      {todos.length === 0 ? (
        <p className="mt-2 flex items-center gap-2 text-olive-700"><CheckCircle2 className="h-5 w-5" /> Her şey yolunda, şu an yapman gereken bir şey yok.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {todos.map((t) => (
            <li key={t.text}>
              <button onClick={() => onGo(t.tab)} className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors ${t.urgent ? "bg-olive-700/10 hover:bg-olive-700/15" : "bg-cream-100 hover:bg-cream-200"}`}>
                <t.icon className="h-6 w-6 shrink-0 text-olive-700" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{t.text}</span>
                  <span className="block text-sm text-muted">{t.hint}</span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 text-olive-700" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export type SalesStats = {
  year: number;
  month: number;
  count: number;
  monthCount: number;
  waiting: number;
  best: { name: string; qty: number } | null;
  limit: { limit: number; year: number; text: string } | null };

/** Bu yılın satışları ve vergi muafiyeti sınırına ne kadar yaklaşıldığı */
function SalesSummary({ stats }: { stats: SalesStats }) {
  const pct = stats.limit ? Math.min(100, (stats.year / stats.limit.limit) * 100) : 0;
  const tone = pct >= 100 ? "bg-terra-600" : pct >= 80 ? "bg-[#e0a84a]" : "bg-olive-700";
  return (
    <>
    <section className="mt-4 rounded-3xl border border-sand-300 bg-cream-50 p-5 md:p-6">
      <p className="text-sm font-semibold text-olive-700">Bu ayın özeti</p>
      <p className="mt-1 text-xl leading-snug text-ink md:text-2xl">
        {stats.monthCount > 0 ? (
          <>
            Bu ay <b className="text-olive-900">{stats.monthCount} sipariş</b> aldın, toplam <b className="text-olive-900">{formatPrice(stats.month)}</b> sattın.
          </>
        ) : (
          "Bu ay henüz sipariş yok. Ürün fotoğraflarını güzelleştirmek ve mağaza hikâyeni yazmak satışları artırır."
        )}
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        {stats.waiting > 0 && (
          <span className="rounded-full bg-[#e0a84a]/20 px-3 py-1.5 font-semibold text-[#7a4f10]">Havalesi beklenen: {formatPrice(stats.waiting)}</span>
        )}
        {stats.best && (
          <span className="rounded-full bg-olive-700/10 px-3 py-1.5 font-semibold text-olive-700">
            En çok satan: {stats.best.name} ({stats.best.qty} adet)
          </span>
        )}
      </div>
    </section>
    <section className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-[1fr_1fr_2fr]">
      <div className="rounded-3xl bg-cream-50 p-4 shadow-soft md:p-5">
        <p className="text-sm text-muted">Bu ay</p>
        <p className="mt-1 font-display text-2xl text-olive-900 md:text-3xl">{formatPrice(stats.month)}</p>
      </div>
      <div className="rounded-3xl bg-cream-50 p-4 shadow-soft md:p-5">
        <p className="text-sm text-muted">Bu yıl · {stats.count} paket</p>
        <p className="mt-1 font-display text-2xl text-olive-900 md:text-3xl">{formatPrice(stats.year)}</p>
      </div>
      <div className="col-span-2 rounded-3xl bg-cream-50 p-4 shadow-soft md:col-span-1 md:p-5">
        {stats.limit ? (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm text-muted">{stats.limit.text}</p>
              <p className="shrink-0 text-sm font-semibold text-ink">%{Math.floor(pct)}</p>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-sand-300">
              <motion.div className={`h-full rounded-full ${tone}`} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }} />
            </div>
            <p className="mt-2 text-sm text-muted">
              {formatPrice(stats.year)} / {formatPrice(stats.limit.limit)} ({stats.limit.year})
            </p>
            {pct >= 80 && (
              <p className={`mt-2 rounded-2xl p-3 text-sm ${pct >= 100 ? "bg-terra-500/10 text-terra-600" : "bg-[#e0a84a]/15 text-[#7a4f10]"}`}>
                {pct >= 100
                  ? "Yıllık muafiyet sınırını aştın. Vergi durumunu güncellemen gerekebilir; mali müşavirine ya da vergi dairesine danış."
                  : "Muafiyet sınırına yaklaşıyorsun. Sınırı aşarsan vergi durumunun değişmesi gerekebilir."}
              </p>
            )}
          </>
        ) : (
          <>
            <p className="text-sm text-muted">Vergi sınırı</p>
            <p className="mt-1 text-sm leading-relaxed text-ink/80">Seçtiğin vergi durumunda platformun takip ettiği bir yıllık satış sınırı yok. Tutarlar kargo dahil, iptaller hariçtir.</p>
          </>
        )}
      </div>
    </section>
    </>
  );
}

export default function SellerPanel({ listings, shop, orders, stats, reviews }: { listings: PanelListing[]; shop: PanelShop; orders: OrderView[]; stats: SalesStats; reviews: PanelReview[] }) {
  const params = useSearchParams();
  const openOrders = orders.filter((o) => ["pending_payment", "preparing", "shipped"].includes(o.parts[0].status)).length;
  const [tab, setTab] = useState<Tab>(() => {
    const q = params.get("sekme");
    if (q === "magaza" || q === "urunler" || q === "siparisler") return q;
    return openOrders ? "siparisler" : "urunler";
  });
  const savedStatus = params.get("kaydedildi");

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Merhaba {shop.name}</p>
          <h1 className="text-4xl text-olive-900 md:text-5xl">Üretici paneli</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {shop.slug && (
            <Link href={`/uretici/${shop.slug}`} target="_blank" className="flex items-center gap-1.5 rounded-full border-2 border-olive-700 px-4 py-2 text-sm font-semibold text-olive-700">
              <ExternalLink className="h-4 w-4" /> Mağazamı gör
            </Link>
          )}
          {shop.slug && (
            <ShareButton
              path={`/uretici/${shop.slug}`}
              title={shop.shopName}
              text={`${shop.shopName} - Buharkent Pazarı'ndaki mağazam. Ürünlerime buradan göz atabilirsiniz:`}
              label="Mağazamı paylaş"
              className="rounded-full bg-olive-700/10 px-4 py-2 hover:bg-olive-700/15"
            />
          )}
          <Link href="/basvurum" className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-olive-900 hover:bg-cream-200">
            <FileCheck2 className="h-4 w-4" /> Belgelerim
          </Link>
          <button onClick={() => signOut({ redirectTo: "/" })} className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-muted hover:text-ink">
            <LogOut className="h-4 w-4" /> Çıkış
          </button>
        </div>
      </div>

      {savedStatus && (
        <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex items-center gap-2 rounded-2xl bg-olive-500/15 px-4 py-3 font-medium text-olive-900">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          {savedStatus === "pending" ? "Ürünün kaydedildi. Ekibimiz kontrol edip onayladıktan sonra sitede görünecek." : "Ürünün kaydedildi ve sitede yayında (en geç 1 dakika içinde görünür)."}
        </motion.p>
      )}

      <PushToggle />

      <TodoList orders={orders} listings={listings} shop={shop} unanswered={reviews.filter((r) => !r.reply).length} onGo={(t) => { setTab(t); document.getElementById("panel-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} />

      <SalesSummary stats={stats} />

      <div id="panel-tabs" className="mt-8 grid scroll-mt-32 grid-cols-3 gap-2">
        {[
          { key: "siparisler" as const, label: "Siparişler", icon: Receipt, n: openOrders },
          { key: "urunler" as const, label: "Ürünlerim", icon: Package, n: 0 },
          { key: "magaza" as const, label: "Mağazam", icon: Store, n: 0 },
        ].map(({ key, label, icon: Icon, n }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-2xl px-2 text-sm font-semibold transition-colors sm:flex-row sm:gap-2 sm:text-base ${tab === key ? "bg-olive-700 text-cream-50" : "border border-sand-300 bg-cream-50 text-olive-900 hover:border-olive-500"}`}
          >
            <Icon className="h-5 w-5" /> {label}
            {n > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-terra-500 px-1.5 text-xs text-cream-50" aria-label={`${n} açık sipariş`}>{n}</span>}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "siparisler" ? (
          <SellerOrders orders={orders} />
        ) : tab === "urunler" ? (
          <div className="space-y-3">
            <Link href="/panel/urun/yeni" className="flex min-h-[64px] items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-olive-700 font-semibold text-olive-700 hover:bg-olive-700/5">
              <Plus className="h-5 w-5" /> Yeni ürün ekle
            </Link>
            {listings.length === 0 && <p className="rounded-3xl bg-cream-50 p-8 text-center text-muted shadow-soft">Henüz ürün eklemedin. İlk ürününü ekleyerek başla!</p>}
            {listings.map((l) => <ListingCard key={l.id} l={l} />)}
            <ReviewReplies reviews={reviews} />
          </div>
        ) : (
          <ShopForm shop={shop} />
        )}
      </div>

      <HelpButton topic="üretici panelini kullanma" />
    </div>
  );
}
