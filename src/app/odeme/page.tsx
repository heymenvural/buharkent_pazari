import type { Metadata } from "next";
import CheckoutForm from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = {
  title: "Ödeme",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <main className="px-5 pb-20 md:px-8 pt-page">
      <CheckoutForm />
    </main>
  );
}