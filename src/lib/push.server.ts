import { createECDH, hkdfSync } from "node:crypto";
import webpush from "web-push";
import { trusted, type Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { ORG } from "@/lib/legal";
import { PushSub } from "@/models/PushSub";

const b64url = (b: Buffer) => b.toString("base64url");

/**
 * Bildirim anahtarları. VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY verilmemişse
 * AUTH_SECRET'tan her seferinde aynı anahtar türetilir, ek ayar gerekmez.
 */
let cached: { publicKey: string; privateKey: string } | null | undefined;
export function vapidKeys() {
  if (cached !== undefined) return cached;
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    cached = { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY };
  } else {
    const secret = process.env.AUTH_SECRET;
    if (!secret) return (cached = null);
    const priv = Buffer.from(hkdfSync("sha256", secret, "buharkent-pazari", "vapid-p256", 32));
    const ecdh = createECDH("prime256v1");
    ecdh.setPrivateKey(priv);
    cached = { publicKey: b64url(ecdh.getPublicKey()), privateKey: b64url(priv) };
  }
  return cached;
}

export type PushPayload = { title: string; body: string; url: string; tag?: string };

/** Kullanıcının izin verdiği tüm cihazlara bildirim gönderir; geçersiz olanları siler */
export async function sendPushToUser(userId: Types.ObjectId | string, payload: PushPayload) {
  const keys = vapidKeys();
  if (!keys) return;
  await connectDB();
  const subs = await PushSub.find({ user: userId }).lean();
  if (!subs.length) return;
  const subject = process.env.VAPID_SUBJECT || (process.env.GMAIL_USER ? `mailto:${process.env.GMAIL_USER}` : ORG.site);
  const dead: string[] = [];
  await Promise.allSettled(
    subs.map((s) =>
      webpush
        .sendNotification({ endpoint: s.endpoint, keys: s.keys }, JSON.stringify(payload), {
          vapidDetails: { subject, publicKey: keys.publicKey, privateKey: keys.privateKey },
          TTL: 60 * 60 * 24,
          urgency: "high",
        })
        .catch((e: { statusCode?: number }) => {
          if (e.statusCode === 404 || e.statusCode === 410) dead.push(s.endpoint);
          else console.error("push error", e.statusCode ?? e);
        }),
    ),
  );
  if (dead.length) await PushSub.deleteMany({ endpoint: trusted({ $in: dead }) });
}
