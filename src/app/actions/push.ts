"use server";

import { z } from "zod";
import { isValidObjectId } from "mongoose";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { rateLimit } from "@/lib/rateLimit";
import { sendPushToUser, vapidKeys } from "@/lib/push.server";
import { PushSub } from "@/models/PushSub";

const subSchema = z.object({
  endpoint: z.string().url().startsWith("https://").max(1000),
  keys: z.object({ p256dh: z.string().min(10).max(200), auth: z.string().min(8).max(100) }),
});

async function uid() {
  const session = await auth();
  const id = session?.user?.id;
  return id && isValidObjectId(id) ? id : null;
}

export async function getPushKey(): Promise<string | null> {
  return vapidKeys()?.publicKey ?? null;
}

export async function savePushSubscription(input: unknown): Promise<{ ok: boolean; error?: string }> {
  const id = await uid();
  if (!id) return { ok: false, error: "Önce giriş yapmalısın." };
  const parsed = subSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Bu cihaz bildirim desteklemiyor." };
  await connectDB();
  // Aynı cihaz başka hesapla kullanılıyorsa artık bu hesaba bağlanır
  await PushSub.updateOne(
    { endpoint: parsed.data.endpoint },
    { $set: { user: id, keys: parsed.data.keys } },
    { upsert: true },
  );
  // Bir hesapta en fazla 10 cihaz
  const extra = await PushSub.find({ user: id }).sort({ createdAt: -1 }).skip(10).select("_id").lean();
  if (extra.length) await PushSub.deleteMany({ _id: { $in: extra.map((e) => e._id) } });
  return { ok: true };
}

export async function removePushSubscription(endpoint: string): Promise<{ ok: boolean }> {
  const id = await uid();
  if (!id || typeof endpoint !== "string") return { ok: false };
  await connectDB();
  await PushSub.deleteOne({ endpoint, user: id });
  return { ok: true };
}

export async function sendTestPush(): Promise<{ ok: boolean; error?: string }> {
  const id = await uid();
  if (!id) return { ok: false, error: "Önce giriş yapmalısın." };
  if (!(await rateLimit(`push-test:${id}`, 5, 10 * 60_000))) return { ok: false, error: "Biraz bekleyip tekrar dene." };
  await sendPushToUser(id, {
    title: "Bildirimler açık ✓",
    body: "Yeni sipariş geldiğinde telefonuna böyle haber vereceğiz.",
    url: "/panel?sekme=siparisler",
    tag: "test",
  });
  return { ok: true };
}
