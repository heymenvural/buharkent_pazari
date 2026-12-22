import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/shop/ProductDetail";
import { getProduct, getSeller, getSellerBySlug, offersFor, productRating } from "@/lib/catalog";
import { ORG } from "@/lib/legal";
import { ensureCatalog, getReviews } from "@/lib/data/catalog.server";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ uretici?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  await ensureCatalog();
  const p = getProduct(slug);
  if (!p) return { title: "Ürün bulunamadı" };
  // WhatsApp, Facebook vb. paylaşımlarda ürün fotoğrafı ve açıklaması görünsün
  const image = p.images?.[0];
  return {
    title: p.name,
    description: p.description,
    alternates: { canonical: `/urun/${p.slug}` },
    openGraph: {
      title: `${p.name} | Buharkent Pazarı`,
      description: p.description,
      url: `/urun/${p.slug}`,
      type: "website",
      locale: "tr_TR",
      siteName: "Buharkent Pazarı",
      images: [image ? { url: image, alt: p.name } : { url: "/og.jpg", width: 1200, height: 630, alt: "Buharkent Pazarı" }],
    },
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  await ensureCatalog();
  const product = getProduct(slug);
  if (!product) notFound();
  const reviews = await getReviews(offersFor(product.id).map((o) => o.id));

  const raw = Array.isArray(sp.uretici) ? sp.uretici[0] : sp.uretici;
  const seller = raw && /^[a-z0-9-]{1,80}$/.test(raw) && getSellerBySlug(raw) ? raw : undefined;

  // Google'da fiyat, stok ve yıldızların görünmesi için yapısal veri (örnek ürünler hariç)
  const sale = offersFor(product.id).filter((o) => !o.demo);
  const variants = sale.flatMap((o) => o.variants.map((v) => ({ v, o })));
  const { rating, reviews: reviewCount } = productRating(product.id);
  const abs = (src: string) => (src.startsWith("http") ? src : `${ORG.site}${src}`);
  const jsonLd = variants.length
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.description,
        url: `${ORG.site}/urun/${product.slug}`,
        ...(product.images?.length ? { image: product.images.map(abs) } : {}),
        offers: sale.map((o) => {
          const prices = o.variants.map((v) => v.price);
          return {
            "@type": "AggregateOffer",
            priceCurrency: "TRY",
            lowPrice: Math.min(...prices),
            highPrice: Math.max(...prices),
            offerCount: o.variants.length,
            availability: o.variants.some((v) => v.stock > 0) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            seller: { "@type": "Organization", name: getSeller(o.sellerId)?.name },
          };
        }),
        ...(reviewCount > 0
          ? { aggregateRating: { "@type": "AggregateRating", ratingValue: Number(rating.toFixed(1)), reviewCount } }
          : {}),
      }
    : null;

  return (
    <main className="px-4 pb-32 md:px-8 pt-page lg:pb-24">
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      )}
      <ProductDetail key={slug} slug={slug} initialSeller={seller} reviews={reviews} />
    </main>
  );
}