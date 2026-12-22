import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SellerProfile from "@/components/shop/SellerProfile";
import { getSellerBySlug, sellerOffers, sellers } from "@/lib/catalog";
import { ensureCatalog, getReviews } from "@/lib/data/catalog.server";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return sellers.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  await ensureCatalog();
  const s = getSellerBySlug(slug);
  if (!s) return { title: "Üretici bulunamadı" };
  const image = s.cover || s.avatar;
  return {
    title: s.name,
    description: s.tagline,
    alternates: { canonical: `/uretici/${s.slug}` },
    openGraph: {
      title: `${s.name} | Buharkent Pazarı`,
      description: s.tagline,
      url: `/uretici/${s.slug}`,
      type: "website",
      locale: "tr_TR",
      siteName: "Buharkent Pazarı",
      images: [image ? { url: image, alt: s.name } : { url: "/og.jpg", width: 1200, height: 630, alt: "Buharkent Pazarı" }],
    },
  };
}

export default async function SellerPage({ params }: Props) {
  const { slug } = await params;
  await ensureCatalog();
  const seller = getSellerBySlug(slug);
  if (!seller) notFound();
  const reviews = await getReviews(sellerOffers(seller.id).map((o) => o.id));
  return (
    <main className="px-4 pb-20 md:px-8 pt-page">
      <SellerProfile slug={slug} reviews={reviews} />
    </main>
  );
}