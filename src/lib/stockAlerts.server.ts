import { connectDB } from "@/lib/db";
import { ORG } from "@/lib/legal";
import { sendBackInStockEmail } from "@/lib/mailer";
import { Listing } from "@/models/Listing";
import { Product } from "@/models/Product";
import { StockAlert } from "@/models/StockAlert";
import { returnStock } from "@/lib/stock";
import type { Types } from "mongoose";

/**
 * Stoğu 0'dan yukarı çıkan seçenekler için bekleyenlere e-posta gönderir.
 * `before`: seçenek kimliği → değişiklikten önceki stok
 */
export async function notifyBackInStock(listingId: string, before: Map<string, number>) {
  try {
    await connectDB();
    const listing = await Listing.findById(listingId).select("product variants status locked").lean();
    if (!listing || listing.status !== "active" || listing.locked) return;
    const back = listing.variants.filter((v) => v.stock > 0 && (before.get(v._id.toString()) ?? 0) === 0);
    if (!back.length) return;

    const product = await Product.findById(listing.product).select("name slug").lean();
    if (!product) return;
    const url = `${ORG.site}/urun/${product.slug}`;

    for (const v of back) {
      const alerts = await StockAlert.find({ listing: listing._id, variantId: v._id }).limit(500).lean();
      for (const a of alerts) {
        await sendBackInStockEmail(a.email, product.name, v.label, url).catch((e) => console.error("back in stock mail", e));
      }
      await StockAlert.deleteMany({ _id: { $in: alerts.map((a) => a._id) } });
    }
  } catch (e) {
    console.error("notifyBackInStock error", e);
  }
}

/** İptal edilen siparişin stoğunu geri verir; seçenek tükenmişse bekleyenlere haber gider */
export async function returnStockAndNotify(listingId: Types.ObjectId | string, variantId: Types.ObjectId | string, qty: number) {
  const before = await Listing.findOne({ _id: listingId, "variants._id": variantId }, { "variants.$": 1 }).lean();
  await returnStock(listingId, variantId, qty);
  const prev = before?.variants?.[0]?.stock;
  if (prev === 0) await notifyBackInStock(String(listingId), new Map([[String(variantId), 0]]));
}
