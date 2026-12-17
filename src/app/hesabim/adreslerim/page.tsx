import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { getMyAddresses } from "@/app/actions/account";
import AddressBook from "@/components/account/AddressBook";

export const metadata: Metadata = { title: "Adreslerim", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AddressesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris?next=/hesabim/adreslerim");
  const addresses = await getMyAddresses();

  return (
    <main className="px-4 pb-20 md:px-8 pt-page">
      <div className="mx-auto max-w-3xl">
        <Link href="/hesabim" className="inline-flex items-center gap-1.5 text-sm font-semibold text-olive-700"><ArrowLeft className="h-4 w-4" /> Hesabım</Link>
        <h1 className="mt-3 text-4xl text-olive-900 md:text-5xl">Adreslerim</h1>
        <p className="mt-2 text-muted">Sipariş verdiğin adresler burada otomatik saklanır. Ödeme sayfasında tek dokunuşla seçebilirsin.</p>
        <AddressBook addresses={addresses} defaultName={session.user.name ?? ""} />
      </div>
    </main>
  );
}
