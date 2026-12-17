import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { checkoutSchema } from "@/lib/validation/checkout";

const MAX_ADDRESSES = 5;
const addressSchema = checkoutSchema.pick({ fullName: true, phone: true, city: true, district: true, address: true });

type Loc = { city: string; district: string; address: string };
const key = (a: Loc) => [a.city, a.district, a.address].join("|").toLocaleLowerCase("tr").replace(/\s+/g, " ");

/** Adresi en başa ekler; aynısı varsa günceller. En fazla 5 adres tutulur. */
export async function saveAddressFor(uid: string, input: unknown): Promise<{ ok: boolean; error?: string; errors?: Record<string, string> }> {
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    parsed.error.issues.forEach((i) => (errors[String(i.path[0])] ??= i.message));
    return { ok: false, errors };
  }
  await connectDB();
  const user = await User.findById(uid).select("addresses");
  if (!user) return { ok: false, error: "Hesap bulunamadı." };
  const rest = user.addresses.filter((a) => key(a) !== key(parsed.data));
  user.set("addresses", [parsed.data, ...rest.map(({ fullName, phone, city, district, address }) => ({ fullName, phone, city, district, address }))].slice(0, MAX_ADDRESSES));
  await user.save();
  return { ok: true };
}

