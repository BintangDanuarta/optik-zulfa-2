import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName, isSameOrigin, verifySession } from "../../../../lib/admin-auth";
import { getFaqs, saveFaqs } from "../../../../lib/site-store";

function authorized(cookieStore) {
  return verifySession(cookieStore.get(adminCookieName)?.value || "");
}

export async function GET() {
  if (!authorized(await cookies())) {
    return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
  }
  return NextResponse.json(await getFaqs());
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
    return NextResponse.json({ error: "Data FAQ tidak valid." }, { status: 400 });
  }

  if (
    !Array.isArray(items) ||
    items.length > 100 ||
    items.some(
      (item) =>
        !item ||
        typeof item.question !== "string" ||
        typeof item.answer !== "string" ||
        !item.question.trim() ||
        !item.answer.trim()
    )
  ) {
    return NextResponse.json(
      { error: "Pastikan setiap pertanyaan dan jawaban sudah diisi." },
      { status: 400 }
    );
  }

  const sanitized = items.map((item) => ({
    question: item.question.trim(),
    answer: item.answer.trim(),
  }));

  await saveFaqs(sanitized);
  revalidatePath("/");
  revalidatePath("/promo-150rb");
  revalidatePath("/asuransi-pt");
  return NextResponse.json({ ok: true });
}
