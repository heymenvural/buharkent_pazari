"use client";

import { useEffect, useState } from "react";
import { BellRing, BellOff, Check, Loader2, Smartphone } from "lucide-react";
import { getPushKey, removePushSubscription, savePushSubscription, sendTestPush } from "@/app/actions/push";

type State = "loading" | "hidden" | "unsupported" | "ios-install" | "denied" | "off" | "on";

function keyToBytes(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

async function registration() {
  return navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
}

/** Üretici paneli: "Sipariş gelince telefonuma haber ver" */
export default function PushToggle() {
  const [state, setState] = useState<State>("loading");
  const [key, setKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      const k = await getPushKey();
      let next: State;
      if (!k) next = "hidden";
      else if (isIOS() && !isStandalone()) next = "ios-install"; // iPhone: önce ana ekrana eklenmeli
      else if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) next = "unsupported"; else if (Notification.permission === "denied") next = "denied";
      else {
        const reg = await registration();
        const sub = await reg.pushManager.getSubscription();
        if (sub) await savePushSubscription(sub.toJSON()); // sunucuda kaybolduysa yeniden kaydet
        next = sub ? "on" : "off";
      }
      if (alive) {
        setKey(k);
        setState(next);
      }
    })().catch(() => alive && setState("unsupported"));
    return () => {
      alive = false;
    };
  }, []);

  const enable = async () => {
    if (!key) return;
    setBusy(true);
    setMsg("");
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setState(perm === "denied" ? "denied" : "off");
        return;
      }
      const reg = await registration();
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(key) }));
      const r = await savePushSubscription(sub.toJSON());
      if (!r.ok) {
        setMsg(r.error ?? "Açılamadı, tekrar dene.");
        return;
      }
      setState("on");
      await sendTestPush();
      setMsg("Bildirimler açıldı. Telefonuna bir deneme bildirimi gönderdik.");
    } catch {
      setMsg("Açılamadı. Sayfayı yenileyip tekrar dene.");
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await removePushSubscription(sub.endpoint);
        await sub.unsubscribe();
      }
      setState("off");
      setMsg("");
    } finally {
      setBusy(false);
    }
  };

  const test = async () => {
    setBusy(true);
    const r = await sendTestPush();
    setMsg(r.ok ? "Deneme bildirimi gönderildi. Birkaç saniye içinde gelmeli." : r.error ?? "Gönderilemedi.");
    setBusy(false);
  };

  if (state === "loading" || state === "hidden") return null;

  if (state === "on") {
    return (
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-olive-500/10 px-4 py-3 text-sm">
        <span className="flex items-center gap-2 font-semibold text-olive-900">
          <Check className="h-5 w-5 text-olive-700" /> Yeni siparişte bu cihaza bildirim gelecek
        </span>
        <span className="flex gap-3">
          <button onClick={test} disabled={busy} className="font-semibold text-olive-700 underline-offset-2 hover:underline disabled:opacity-50">
            Deneme gönder
          </button>
          <button onClick={disable} disabled={busy} className="text-muted underline-offset-2 hover:underline disabled:opacity-50">
            Kapat
          </button>
        </span>
        {msg && <p className="w-full text-olive-900" role="status">{msg}</p>}
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-[1.75rem] border-2 border-olive-700/25 bg-cream-50 p-5 md:p-6">
      <div className="flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-olive-700 text-cream-50">
          {state === "denied" ? <BellOff className="h-6 w-6" /> : <BellRing className="h-6 w-6" />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl text-olive-900">Sipariş gelince telefonuna haber verelim</h2>

          {state === "off" && (
            <>
              <p className="mt-1 text-muted">Yeni sipariş geldiğinde telefonun çalar gibi bildirim gelir. Siteye girmene gerek kalmaz.</p>
              <button onClick={enable} disabled={busy} className="mt-4 flex min-h-[48px] items-center gap-2 rounded-full bg-olive-700 px-6 font-semibold text-cream-50 hover:bg-olive-900 disabled:opacity-60">
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <BellRing className="h-5 w-5" />} Bildirimleri aç
              </button>
              <p className="mt-2 text-xs text-muted">Telefon &quot;izin verilsin mi?&quot; diye sorunca <b>İzin ver</b>&apos;e dokun.</p>
            </>
          )}

          {state === "ios-install" && (
            <div className="mt-2 space-y-2 text-ink/80">
              <p>iPhone&apos;da bildirim almak için siteyi önce ana ekrana eklemen gerekiyor:</p>
              <ol className="list-decimal space-y-1 pl-5">
                <li>Safari&apos;de alttaki <b>Paylaş</b> düğmesine (kare ve yukarı ok) dokun.</li>
                <li><b>Ana Ekrana Ekle</b>&apos;yi seç.</li>
                <li>Ana ekranda çıkan <b>Buharkent Pazarı</b> simgesinden siteyi aç, bu sayfaya gel ve <b>Bildirimleri aç</b>&apos;a dokun.</li>
              </ol>
            </div>
          )}

          {state === "denied" && (
            <p className="mt-1 text-ink/80">
              Bu cihazda bildirimlere daha önce <b>izin verilmemiş</b>. Telefonunun ayarlarından (Ayarlar → Bildirimler → tarayıcın) ya da adres çubuğundaki kilit simgesinden bu siteye izin ver, sonra sayfayı yenile.
            </p>
          )}

          {state === "unsupported" && (
            <p className="mt-1 flex items-start gap-2 text-ink/80">
              <Smartphone className="mt-0.5 h-5 w-5 shrink-0" /> Bu tarayıcı bildirim desteklemiyor. Telefonunda Chrome ile açarsan bildirimleri açabilirsin. Yeni siparişler e-postana gelmeye devam eder.
            </p>
          )}

          {msg && <p className="mt-3 text-sm font-medium text-terra-600" role="status">{msg}</p>}
        </div>
      </div>
    </div>
  );
}
