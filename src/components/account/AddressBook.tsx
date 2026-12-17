"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MapPin, Phone, Plus, Trash2 } from "lucide-react";
import { addAddress, deleteAddress, type SavedAddress } from "@/app/actions/account";

const inputCls = (err?: string) =>
  `w-full rounded-2xl border bg-cream-100 px-4 py-3 text-ink outline-none focus:border-olive-500 ${err ? "border-terra-500" : "border-sand-300"}`;

export default function AddressBook({ addresses, defaultName }: { addresses: SavedAddress[]; defaultName: string }) {
  const router = useRouter();
  const [adding, setAdding] = useState(addresses.length === 0);
  const [form, setForm] = useState({ fullName: defaultName, phone: "", city: "", district: "", address: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const [removing, setRemoving] = useState<string | null>(null);

  const set = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const r = await addAddress(form);
      if (!r.ok) return setErrors(r.errors ?? { form: r.error ?? "Kaydedilemedi." });
      setAdding(false);
      setForm({ fullName: defaultName, phone: "", city: "", district: "", address: "" });
      router.refresh();
    });
  };

  const remove = (id: string) => {
    if (!confirm("Bu adres silinsin mi?")) return;
    setRemoving(id);
    start(async () => {
      await deleteAddress(id);
      setRemoving(null);
      router.refresh();
    });
  };

  const field = (k: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      <input value={form[k]} onChange={(e) => set(k, e.target.value)} className={inputCls(errors[k])} {...props} />
      {errors[k] && <span className="mt-1 block text-sm text-terra-600">{errors[k]}</span>}
    </label>
  );

  return (
    <div className="mt-8 space-y-3">
      {addresses.map((a) => (
        <div key={a.id} className="flex items-start gap-4 rounded-[1.75rem] border border-sand-300 bg-cream-50 p-5">
          <MapPin className="mt-1 h-5 w-5 shrink-0 text-olive-700" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink">{a.fullName}</p>
            <p className="mt-1 text-ink/80">{a.address}</p>
            <p className="text-ink/80">{a.district} / {a.city}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><Phone className="h-4 w-4" /> {a.phone}</p>
          </div>
          <button
            type="button"
            onClick={() => remove(a.id)}
            disabled={pending}
            className="flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-terra-600 hover:bg-terra-500/10"
          >
            {removing === a.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Sil
          </button>
        </div>
      ))}

      {adding ? (
        <form onSubmit={save} noValidate className="space-y-4 rounded-[1.75rem] border border-sand-300 bg-cream-50 p-5 md:p-7">
          <h2 className="text-2xl text-olive-900">Yeni adres</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {field("fullName", "Ad Soyad", { autoComplete: "name", maxLength: 80 })}
            {field("phone", "Cep telefonu", { type: "tel", inputMode: "tel", placeholder: "05XX XXX XX XX", autoComplete: "tel", maxLength: 20 })}
            {field("city", "İl", { autoComplete: "address-level1", maxLength: 40 })}
            {field("district", "İlçe", { autoComplete: "address-level2", maxLength: 40 })}
          </div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Açık adres</span>
            <textarea
              rows={3}
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
              maxLength={300}
              autoComplete="street-address"
              className={`${inputCls(errors.address)} resize-none`}
            />
            {errors.address && <span className="mt-1 block text-sm text-terra-600">{errors.address}</span>}
          </label>
          {errors.form && <p className="text-sm text-terra-600">{errors.form}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={pending} className="flex min-h-[48px] items-center gap-2 rounded-full bg-olive-700 px-6 font-semibold text-cream-50 disabled:opacity-60">
              {pending && <Loader2 className="h-4 w-4 animate-spin" />} Adresi kaydet
            </button>
            {addresses.length > 0 && (
              <button type="button" onClick={() => setAdding(false)} className="min-h-[48px] rounded-full px-6 font-semibold text-muted hover:bg-cream-200">
                Vazgeç
              </button>
            )}
          </div>
        </form>
      ) : (
        addresses.length < 5 && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex w-full items-center justify-center gap-2 rounded-[1.75rem] border-2 border-dashed border-sand-400 p-5 font-semibold text-olive-700 hover:border-olive-500"
          >
            <Plus className="h-5 w-5" /> Yeni adres ekle
          </button>
        )
      )}
    </div>
  );
}
