"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useSession, signOut } from "next-auth/react";
import { ChevronDown, LayoutGrid, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart, selectCount } from "@/store/cart";
import { useUI } from "@/store/ui";
import { categories, sellers } from "@/lib/catalog";
import { useScrollLock } from "@/lib/scrollLock";

const menuLinks = [
  { href: "/urunler", label: "Tüm ürünler" },
  { href: "/ureticiler", label: "Üreticiler" },
  { href: "/siparis-takip", label: "Sipariş takibi" },
  { href: "/favorilerim", label: "Favorilerim" },
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/uretici-ol", label: "Üretici ol" },
  { href: "/sss", label: "Sıkça sorulanlar" },
  { href: "/canli-pazar", label: "Canlı Pazar (3D gezinti)" },
];

// Sunucuda false, tarayıcıda true: sepet sayısı gibi tarayıcıya özel bilgiler hidrasyondan sonra gösterilir
const noop = () => () => {};
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

function SearchBox({ className = "", onDone }: { className?: string; onDone?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        const v = q.trim().slice(0, 60);
        if (!v) return;
        router.push(`/urunler?q=${encodeURIComponent(v)}`);
        onDone?.();
      }}
    >
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        maxLength={60}
        aria-label="Ürün ara"
        placeholder="Ürün ara: incir, zeytinyağı, bal..."
        className="w-full rounded-full border border-sand-300 bg-cream-100 py-2.5 pl-11 pr-4 text-sm outline-none transition-colors focus:border-olive-500 focus:bg-cream-50"
      />
    </form>
  );
}

const iconBtn =
  "relative grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-cream-200 [&_svg]:h-5 [&_svg]:w-5";

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const mounted = useMounted();
  const count = useCart(selectCount);
  const openCart = useUI((s) => s.openCart);
  useScrollLock(open);

  // Sayfa değişince açık menüler kapanır
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    setOpen(false);
    setCatOpen(false);
  }

  const user = session?.user;
  const userInitials = user?.name
    ?.split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toLocaleUpperCase("tr"))
    .join("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => setOpen(false);

  // Canlı Pazar tam ekran çalışır, kendi menüsü var
  if (pathname === "/canli-pazar") return null;

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50">
        <header className={`border-b bg-cream-50 transition-[border-color,box-shadow] ${scrolled ? "border-sand-300 shadow-soft" : "border-sand-300/70"}`}>
          {sellers.some((x) => x.demo) && (
            <p className="demo-bar h-7 truncate bg-[#f3e3bd] px-4 text-center text-[13px] font-semibold leading-7 text-[#6b4a12]">
              Tanıtım modu: örnek üreticiler gösteriliyor, bu ürünler satın alınamaz
            </p>
          )}

          <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 md:h-[72px] md:gap-5 md:px-8">
            <Link href="/" onClick={close} className="flex shrink-0 items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-olive-700 font-display text-lg text-cream-50">B</span>
              <span className="font-display text-xl text-olive-900">Buharkent Pazarı</span>
            </Link>

            <div
              className="relative hidden lg:block"
              onMouseEnter={() => setCatOpen(true)}
              onMouseLeave={() => setCatOpen(false)}
            >
              <button
                aria-expanded={catOpen}
                onClick={() => setCatOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-olive-900 transition-colors hover:bg-cream-200"
              >
                <LayoutGrid className="h-4 w-4" />
                Kategoriler
                <ChevronDown className={`h-4 w-4 transition-transform ${catOpen ? "rotate-180" : ""}`} />
              </button>
              {catOpen && (
                <div className="absolute left-0 top-full pt-2">
                  <div className="grid w-[460px] grid-cols-2 gap-1 rounded-2xl border border-sand-300 bg-cream-50 p-2 shadow-soft">
                    {categories.map((c) => {
                      const Icon = c.icon;
                      return (
                        <Link key={c.slug} href={`/kategori/${c.slug}`} className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-cream-200">
                          <Icon className="h-5 w-5 shrink-0 text-olive-700" />
                          <span className="text-[15px] font-medium text-ink">{c.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/ureticiler"
              className="hidden shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold text-olive-900 transition-colors hover:bg-cream-200 lg:block"
            >
              Üreticiler
            </Link>

            <SearchBox className="hidden max-w-xl flex-1 md:block" />

            <div className="ml-auto flex items-center gap-0.5 md:gap-2">
              <Link href={user ? "/hesabim" : "/giris"} aria-label={user ? "Hesabım" : "Giriş yap"} className={`${iconBtn} hidden sm:grid`}>
                {mounted && status === "authenticated" && userInitials ? (
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-olive-700 text-xs font-bold text-cream-50">{userInitials}</span>
                ) : (
                  <User />
                )}
              </Link>
              <button id="cart-icon" aria-label={mounted && count > 0 ? `Sepet, ${count} ürün` : "Sepet"} onClick={openCart} className={iconBtn}>
                <ShoppingBag />
                {mounted && count > 0 && (
                  <span className="absolute right-0 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-olive-700 px-1 text-[10px] font-bold text-cream-50">
                    {count}
                  </span>
                )}
              </button>
              <button aria-label={open ? "Menüyü kapat" : "Menü"} aria-expanded={open} onClick={() => setOpen((v) => !v)} className={`${iconBtn} lg:hidden`}>
                {open ? <X /> : <Menu />}
              </button>
            </div>
          </div>

          <div className="px-4 pb-3 md:hidden">
            <SearchBox onDone={close} />
          </div>
        </header>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-cream-100 px-4 pb-10 pt-[calc(var(--hdr)+var(--demo)+1rem)] lg:hidden">
          <p className="text-sm font-semibold text-muted">Kategoriler</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {categories.map((c) => {
              const Icon = c.icon;
              return (
                <Link key={c.slug} href={`/kategori/${c.slug}`} onClick={close} className="flex items-center gap-3 rounded-2xl border border-sand-300 bg-cream-50 p-3">
                  <Icon className="h-5 w-5 shrink-0 text-olive-700" />
                  <span className="text-[15px] font-semibold text-ink">{c.short}</span>
                </Link>
              );
            })}
          </div>

          <ul className="mt-6 divide-y divide-sand-300 rounded-2xl border border-sand-300 bg-cream-50">
            {menuLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={close} className="block px-4 py-3.5 text-[17px] font-semibold text-olive-900">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-col gap-3">
            {user ? (
              <>
                <Link href="/hesabim" onClick={close} className="w-full rounded-full bg-olive-700 py-4 text-center font-semibold text-cream-50">
                  Hesabım
                </Link>
                <button
                  onClick={() => {
                    close();
                    signOut({ redirectTo: "/" });
                  }}
                  className="w-full rounded-full border border-olive-700 py-4 font-semibold text-olive-700"
                >
                  Çıkış yap
                </button>
              </>
            ) : (
              <>
                <Link href="/giris" onClick={close} className="w-full rounded-full bg-olive-700 py-4 text-center font-semibold text-cream-50">
                  Giriş yap
                </Link>
                <Link href="/kayit" onClick={close} className="w-full rounded-full border border-olive-700 py-4 text-center font-semibold text-olive-700">
                  Kayıt ol
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
