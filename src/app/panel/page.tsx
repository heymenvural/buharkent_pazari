import type { Metadata } from "next";
import { trusted } from "mongoose";
import { Suspense } from "react";
import { getApprovedSeller } from "@/lib/data/seller.server";
import { Listing } from "@/models/Listing";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { Review } from "@/models/Review";
import { toOrderView } from "@/lib/data/orders.server";
import { SALES_LIMITS } from "@/lib/compliance";
import SellerPanel, { type PanelListing, type PanelReview, type PanelShop } from "@/components/seller/SellerPanel";

export const metadata: Metadata = { title: "Üretici paneli", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PanelPage() {
  const { user, profile } = await getApprovedSeller();
  const listings = await Listing.find({ seller: user._id }).sort({ updatedAt: -1 }).lean();
  const products = await Product.find({ _id: trusted({ $in: listings.map((l) => l.product) }) }).select("name").lean();

  const items: PanelListing[] = listings.map((l) => ({
    id: l._id.toString(),
    productName: products.find((p) => p._id.toString() === l.product.toString())?.name ?? "Ürün",
    image: l.images?.[0],
    status: l.status,
    locked: !!l.locked,
    adminNote: l.adminNote,
    minPrice: Math.min(...l.variants.map((v) => v.price)),
    stock: l.variants.reduce((a, v) => a + v.stock, 0),
    variants: [...l.variants].sort((a, b) => a.size - b.size).map((v) => v.label),
    stocks: [...l.variants].sort((a, b) => a.size - b.size).map((v) => ({ id: v._id.toString(), label: v.label, stock: v.stock })),
  }));

  const shop: PanelShop = {
    name: user.name,
    slug: profile.slug,
    shopName: profile.shopName ?? user.name,
    tagline: profile.tagline ?? "",
    story: (profile.story?.length ? profile.story : [profile.description]).join("\n\n"),
    avatar: profile.avatar ?? "",
    cover: profile.cover ?? "",
    freeShippingOver: profile.freeShippingOver ? String(profile.freeShippingOver) : "",
    cod: !!profile.codEnabled,
    ask: !!profile.askEnabled,
    phone: profile.phone,
  };

  // Siparişlerde üretici sadece kendi paketini görür
  const orderDocs = await Order.find({ "parts.seller": user._id }).sort({ createdAt: -1 }).limit(200).lean();
  const orders = orderDocs.map((o) => toOrderView(o, { onlySeller: user._id.toString() }));

  // Bu yılın satışları (iptaller hariç, kargo dahil): vergi muafiyeti sınırını takip için
  const now = new Date();
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const yearOrders = await Order.find({ "parts.seller": user._id, createdAt: trusted({ $gte: yearStart }) })
    .select("createdAt parts.seller parts.status parts.total parts.items.name parts.items.qty")
    .lean();
  const me = user._id.toString();
  const agg = { year: 0, month: 0, count: 0, monthCount: 0, waiting: 0 };
  const sold = new Map<string, number>();
  for (const o of yearOrders)
    for (const p of o.parts)
      if (p.seller.toString() === me && p.status !== "cancelled") {
        agg.year += p.total;
        agg.count += 1;
        if (p.status === "pending_payment") agg.waiting += p.total;
        if (new Date(o.createdAt) >= monthStart) {
          agg.month += p.total;
          agg.monthCount += 1;
          for (const it of p.items) sold.set(it.name, (sold.get(it.name) ?? 0) + it.qty);
        }
      }
  const best = [...sold.entries()].sort((a, b) => b[1] - a[1])[0];
  const limit = profile.taxStatus ? SALES_LIMITS[profile.taxStatus] : undefined;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const stats = {
    year: r2(agg.year),
    month: r2(agg.month),
    count: agg.count,
    monthCount: agg.monthCount,
    waiting: r2(agg.waiting),
    best: best ? { name: best[0], qty: best[1] } : null,
    limit: limit ? { ...limit } : null,
  };

  // Ürünlerine yapılan son yorumlar (cevap yazabilsin diye)
  const reviewDocs = await Review.find({ listing: trusted({ $in: listings.map((l) => l._id) }), status: "published", demo: { $ne: true } })
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();
  const reviews: PanelReview[] = reviewDocs.map((r) => ({
    id: r._id.toString(),
    productName: items.find((i) => i.id === r.listing.toString())?.productName ?? "Ürün",
    name: r.name,
    rating: r.rating,
    text: r.text,
    date: new Date(r.createdAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }),
    reply: r.reply ?? "",
  }));

  return (
    <main className="px-4 pb-20 md:px-8 pt-page">
      <Suspense>
        <SellerPanel listings={items} shop={shop} orders={orders} stats={stats} reviews={reviews} />
      </Suspense>
    </main>
  );
}
