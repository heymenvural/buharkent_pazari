import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/compliance";

/**
 * Üretici sayfalarında sağ altta sabit duran yardım butonu.
 * Takıldığı yerde üretici tek dokunuşla derneğe WhatsApp'tan yazabilir.
 */
export default function HelpButton({ topic }: { topic: string }) {
  return (
    <a
      href={whatsappLink(`Merhaba, Buharkent Pazarı'nda ${topic} konusunda yardıma ihtiyacım var.`)}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 right-4 z-30 flex min-h-[52px] items-center gap-2 rounded-full bg-[#1f8f4e] px-5 font-semibold text-white shadow-lg hover:bg-[#187a42] md:bottom-6 md:right-6"
    >
      <MessageCircle className="h-5 w-5" /> Yardım al
    </a>
  );
}
