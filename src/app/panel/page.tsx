import type { Metadata } from "next";
import { trusted } from "mongoose";
import { Suspense } from "react";
import { getApprovedSeller } from "@/lib/data/seller.server";
import { Listing } from "@/models/Listing";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { toOrderView } from "@/lib/data/orders.server";
import { SALES_LIMITS } from "@/lib/compliance";
import SellerPanel, { type PanelListing, type PanelShop } from "@/components/seller/SellerPanel";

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
    .select("createdAt parts.seller parts.status parts.total")
    .lean();
  const me = user._id.toString();
  const agg = { year: 0, month: 0, count: 0 };
  for (const o of yearOrders)
    for (const p of o.parts)
      if (p.seller.toString() === me && p.status !== "cancelled") {
        agg.year += p.total;
        agg.count += 1;
        if (new Date(o.createdAt) >= monthStart) agg.month += p.total;
      }
  const limit = profile.taxStatus ? SALES_LIMITS[profile.taxStatus] : undefined;
  const stats = { year: Math.round(agg.year * 100) / 100, month: Math.round(agg.month * 100) / 100, count: agg.count, limit: limit ? { ...limit } : null };

  return (
    <main className="px-4 pb-20 md:px-8 pt-page">
      <Suspense>
        <SellerPanel listings={items} shop={shop} orders={orders} stats={stats} />
      </Suspense>
    </main>
  );
}
