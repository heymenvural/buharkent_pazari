"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { isValidObjectId } from "mongoose";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { saveAddressFor } from "@/lib/addresses.server";

export type SavedAddress = { id: string; fullName: string; phone: string; city: string; district: string; address: string };
export type Result = { ok: boolean; error?: string; errors?: Record<string, string> };

const MAX_FAVORITES = 200;

async function currentUserId() {
  const session = await auth();
  const id = session?.user?.id;
  return id && isValidObjectId(id) ? id : null;
}

/* ---------- Adresler ---------- */
export async function getMyAddresses(): Promise<SavedAddress[]> {
  const uid = await currentUserId();
  if (!uid) return [];
  await connectDB();
  const user = await User.findById(uid).select("addresses").lean();
  return (user?.addresses ?? []).map((a) => ({
    id: a._id.toString(),
    fullName: a.fullName,
    phone: a.phone,
    city: a.city,
    district: a.district,
    address: a.address,
  }));
}

export async function addAddress(input: unknown): Promise<Result> {
  const uid = await currentUserId();
  if (!uid) return { ok: false, error: "Önce giriş yapmalısın." };
  const r = await saveAddressFor(uid, input);
  if (r.ok) revalidatePath("/hesabim/adreslerim");
  return r;
}

export async function deleteAddress(id: string): Promise<Result> {
  const uid = await currentUserId();
  if (!uid || !isValidObjectId(id)) return { ok: false, error: "Geçersiz istek." };
  await connectDB();
  await User.updateOne({ _id: uid }, { $pull: { addresses: { _id: id } } });
  revalidatePath("/hesabim/adreslerim");
  return { ok: true };
}

/* ---------- Favoriler ---------- */
const favSchema = z.array(z.string().regex(/^[a-z0-9-]{1,40}$/i)).max(MAX_FAVORITES);

export async function getMyFavorites(): Promise<string[]> {
  const uid = await currentUserId();
  if (!uid) return [];
  await connectDB();
  const user = await User.findById(uid).select("favorites").lean();
  return user?.favorites ?? [];
}

export async function saveMyFavorites(ids: unknown): Promise<Result> {
  const uid = await currentUserId();
  if (!uid) return { ok: false };
  const parsed = favSchema.safeParse(ids);
  if (!parsed.success) return { ok: false };
  await connectDB();
  await User.updateOne({ _id: uid }, { $set: { favorites: [...new Set(parsed.data)] } });
  return { ok: true };
}
