import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName, isSameOrigin, verifySession } from "../../../../lib/admin-auth";
import { getProducts, saveProducts } from "../../../../lib/catalog";

function authorized(cookieStore) {
  return verifySession(cookieStore.get(adminCookieName)?.value || "");
}

function isValidImagePath(image) {
  return (
    typeof image === "string" &&
    !image.includes("..") &&
    /^\/(?:images|uploads)\/[a-zA-Z0-9._/-]+$/.test(image)
  );
}

function isValidMarketplaceUrl(url) {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function GET() {
  if (!authorized(await cookies())) {
    return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
  }
  return NextResponse.json(await getProducts());
}

export async function PUT(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Permintaan lintas asal ditolak." }, { status: 403 });
  }
  if (!authorized(await cookies())) {
    return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
  }
  let products;
  try {
    products = await request.json();
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }

  if (
    !Array.isArray(products) ||
    products.length > 300 ||
    products.some(
      (p) =>
        !p ||
        typeof p.id !== "string" ||
        typeof p.name !== "string" ||
        typeof p.description !== "string" ||
        !p.name.trim() ||
        !p.description.trim() ||
        !isValidImagePath(p.image) ||
        !isValidMarketplaceUrl(p.marketplaceUrl || "")
    )
  ) {
    return NextResponse.json(
      { error: "Pastikan nama, deskripsi, foto, dan link marketplace (jika diisi) valid." },
      { status: 400 }
    );
  }

  const sanitized = products.map((p) => ({
    id: p.id.trim(),
    name: p.name.trim(),
    category: typeof p.category === "string" && p.category.trim() ? p.category.trim() : "Kacamata optik",
    shape: typeof p.shape === "string" ? p.shape.trim() : "",
    color: typeof p.color === "string" ? p.color.trim() : "",
    price: typeof p.price === "string" ? p.price.trim() : "",
    lensNote: typeof p.lensNote === "string" ? p.lensNote.trim() : "",
    image: p.image.trim(),
    description: p.description.trim(),
    featured: Boolean(p.featured),
    marketplaceUrl: typeof p.marketplaceUrl === "string" ? p.marketplaceUrl.trim() : "",
  }));

  await saveProducts(sanitized);
  revalidatePath("/");
  revalidatePath("/koleksi");
  return NextResponse.json({ ok: true });
}
