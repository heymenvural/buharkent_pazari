import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import ResetForm from "@/components/auth/ResetForm";

export const metadata: Metadata = { title: "Şifremi unuttum", robots: { index: false } };

type Props = { searchParams: Promise<{ email?: string | string[] }> };

export default async function ResetPage({ searchParams }: Props) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.email) ? sp.email[0] : sp.email;
  return (
    <main className="px-4 pb-20 md:px-8 pt-page">
      <AuthShell title="Şifremi unuttum" subtitle="E-postana bir kod gönderelim, yeni şifreni belirle.">
        <ResetForm initialEmail={(raw ?? "").slice(0, 120)} />
      </AuthShell>
    </main>
  );
}
