"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

/**
 * Paylaş: telefonda sistemin paylaşım menüsü açılır (WhatsApp, SMS, Instagram...).
 * Bilgisayarda bağlantı kopyalanır.
 */
export default function ShareButton({ path, title, text, className = "", label = "Paylaş" }: { path: string; title: string; text: string; className?: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = `${window.location.origin}${path}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // kullanıcı vazgeçti
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <button type="button" onClick={share} aria-label={label || `${title} paylaş`} title="Paylaş" className={`flex items-center justify-center gap-1.5 ${className}`}>
      {copied ? <Check className="h-5 w-5 text-olive-700" /> : <Share2 className="h-5 w-5 text-olive-900" />}
      {label && <span className="text-sm font-semibold text-olive-900">{copied ? "Bağlantı kopyalandı" : label}</span>}
    </button>
  );
}
