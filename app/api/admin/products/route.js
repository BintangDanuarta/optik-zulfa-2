import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName, verifySession } from "../../../../lib/admin-auth";
import { getProducts, saveProducts } from "../../../../lib/catalog";

function authorized(cookieStore) { return verifySession(cookieStore.get(adminCookieName)?.value || ""); }

export async function GET() {
  if (!authorized(await cookies())) return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
  return NextResponse.json(await getProducts());
}

export async function PUT(request) {
  if (!authorized(await cookies())) return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
  let products;
  try { products = await request.json(); } catch { return NextResponse.json({ error: "Data tidak valid." }, { status: 400 }); }
  if (!Array.isArray(products) || products.length > 300 || products.some((p) => !p || typeof p.id !== "string" || typeof p.name !== "string" || typeof p.description !== "string" || typeof p.image !== "string" || !p.name.trim() || !p.description.trim() || !(p.image.startsWith("/images/") || p.image.startsWith("/uploads/")))) {
    return NextResponse.json({ error: "Pastikan nama, deskripsi, dan foto setiap produk valid." }, { status: 400 });
  }
  await saveProducts(products);
  return NextResponse.json({ ok: true });
}