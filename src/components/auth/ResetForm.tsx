"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { requestPasswordReset, resetPassword } from "@/app/actions/auth";

const input =
  "w-full rounded-2xl border border-sand-300 bg-cream-100 px-4 py-3.5 text-ink outline-none focus:border-olive-500";

export default function ResetForm({ initialEmail }: { initialEmail: string }) {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrors({});
    if (!email.trim()) return setErrors({ email: "E-posta adresini yaz." });
    setLoading(true);
    const res = await requestPasswordReset(email);
    setLoading(false);
    if (res.wait) {
      setWait(res.wait);
      setStep("code");
      return;
    }
    if (!res.ok) return setErrors(res.errors ?? { form: "Kod gönderilemedi." });
    setWait(60);
    setStep("code");
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    const res = await resetPassword({ email, code: code.replace(/\D/g, ""), password });
    setLoading(false);
    if (!res.ok) return setErrors(res.errors ?? { form: "Şifre yenilenemedi." });
    router.push("/giris?reset=1");
  };

  const err = (k: string) => errors[k] && <p className="mt-1.5 text-sm font-medium text-terra-600">{errors[k]}</p>;

  if (step === "email") {
    return (
      <form onSubmit={send} noValidate className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Hesabının e-posta adresi</span>
          <input type="email" autoComplete="email" value={email} maxLength={120} onChange={(e) => setEmail(e.target.value)} className={input} />
          {err("email")}
        </label>
        {err("form")}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-olive-700 py-4 font-semibold text-cream-50 transition-colors hover:bg-olive-900 disabled:opacity-60"
        >
          {loading && <Loader2 className="h-5 w-5 animate-spin" />} Kod gönder
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={save} noValidate className="space-y-4">
      <p className="rounded-2xl bg-cream-200 px-4 py-3 text-sm text-olive-900">
        <b>{email}</b> adresine bir hesap kayıtlıysa 6 haneli kod gönderdik. Gelen kutunu ve gereksiz (spam) klasörünü kontrol et.
      </p>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-ink">E-postana gelen 6 haneli kod</span>
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          className={`${input} text-center font-display text-2xl tracking-[0.4em]`}
        />
        {err("code")}
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-ink">Yeni şifre</span>
        <span className="mb-1.5 block text-xs text-muted">En az 8 karakter, en az bir harf ve bir rakam</span>
        <span className="relative block">
          <input
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            maxLength={128}
            onChange={(e) => setPassword(e.target.value)}
            className={`${input} pr-12`}
          />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label="Şifreyi göster" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted">
            {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </span>
        {err("password")}
      </label>
      {err("email")}
      {err("form")}
      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-olive-700 py-4 font-semibold text-cream-50 transition-colors hover:bg-olive-900 disabled:opacity-60"
      >
        {loading && <Loader2 className="h-5 w-5 animate-spin" />} Şifremi yenile
      </button>
      <p className="text-center text-sm text-muted">
        Kod gelmedi mi?{" "}
        {wait > 0 ? (
          <span>{wait} sn sonra tekrar gönderebilirsin</span>
        ) : (
          <button type="button" onClick={() => send()} className="font-semibold text-olive-700 hover:underline">
            Tekrar gönder
          </button>
        )}
      </p>
    </form>
  );
}
