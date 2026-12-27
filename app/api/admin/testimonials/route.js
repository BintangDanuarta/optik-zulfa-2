import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName, isSameOrigin, verifySession } from "../../../../lib/admin-auth";
import { getTestimonials, saveTestimonials } from "../../../../lib/site-store";

const VALID_CATEGORIES = new Set(["frame", "bluecromic", "klaim"]);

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

export async function GET() {
  if (!authorized(await cookies())) {
    return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
  }
  return NextResponse.json(await getTestimonials());
}

export async function PUT(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Permintaan lintas asal ditolak." }, { status: 403 });
  }
  if (!authorized(await cookies())) {
    return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
  }

  let items;
  try {
    items = await request.json();
  } catch {
    return NextResponse.json({ error: "Data testimoni tidak valid." }, { status: 400 });
  }

  if (
    !Array.isArray(items) ||
    items.length > 200 ||
    items.some(
      (item) =>
        !item ||
        typeof item.id !== "string" ||
        typeof item.quote !== "string" ||
        typeof item.customer !== "string" ||
        !item.quote.trim() ||
        !item.customer.trim() ||
        !isValidImagePath(item.image)
    )
  ) {
    return NextResponse.json(
      { error: "Pastikan nama pelanggan, isi testimoni, dan foto sudah terisi dengan benar." },
      { status: 400 }
    );
  }

  const sanitized = items.map((item) => ({
    id: item.id.trim(),
    category: VALID_CATEGORIES.has(item.category) ? item.category : "frame",
    tag: typeof item.tag === "string" && item.tag.trim() ? item.tag.trim() : "Pelanggan Optik Zulfa 2",
    quote: item.quote.trim(),
    customer: item.customer.trim(),
    detail: typeof item.detail === "string" && item.detail.trim() ? item.detail.trim() : "Kacamata Optik Zulfa 2",
    image: item.image.trim(),
    alt:
      typeof item.alt === "string" && item.alt.trim()
        ? item.alt.trim()
        : `Testimoni ${item.customer.trim()} di Optik Zulfa 2`,
  }));

  await saveTestimonials(sanitized);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
