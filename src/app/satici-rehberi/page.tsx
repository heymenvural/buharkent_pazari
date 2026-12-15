import type { Metadata } from "next";
import SellerGuide from "@/components/pages/SellerGuide";

export const metadata: Metadata = {
  title: "Satıcı Rehberi",
  description: "Buharkent Pazarı'nda satış yapmak için gerekli belgeler ve adımlar.",
};

export default function SellerGuidePage() {
  return (
    <main className="px-4 pb-20 md:px-8 pt-page">
      <SellerGuide />
    </main>
  );
}