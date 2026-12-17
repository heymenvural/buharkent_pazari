"use server";

import { headers } from "next/headers";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { rateLimit } from "@/lib/rateLimit";
import { Listing } from "@/models/Listing";
import { StockAlert } from "@/models/StockAlert";

const schema = z.object({
  listingId: z.string().refine(isValidObjectId),
  variantId: z.string().refine(isValidObjectId),
  email: z.string().trim().toLowerCase().email("Geçerli bir e-posta adresi yaz").max(120),
});

export async function subscribeStockAlert(input: unknown): Promise<{ ok: boolean; error?: string }> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Geçersiz istek." };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!(await rateLimit(`stock-alert:${ip}`, 20, 60 * 60_000))) return { ok: false, error: "Çok fazla deneme. Biraz sonra tekrar dene." };

  const { listingId, variantId, email } = parsed.data;
  await connectDB();
  const listing = await Listing.findOne({ _id: listingId, "variants._id": variantId }).select("_id").lean();
  if (!listing) return { ok: false, error: "Ürün bulunamadı." };
  await StockAlert.updateOne({ listing: listingId, variantId, email }, { $setOnInsert: { createdAt: new Date() } }, { upsert: true });
  return { ok: true };
}
