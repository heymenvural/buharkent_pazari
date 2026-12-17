import { connectDB } from "@/lib/db";
import { ORG } from "@/lib/legal";
import { sendBackInStockEmail } from "@/lib/mailer";
import { Listing } from "@/models/Listing";
import { Product } from "@/models/Product";
import { StockAlert } from "@/models/StockAlert";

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
