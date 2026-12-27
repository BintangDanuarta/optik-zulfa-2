import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName, verifySession } from "../../../../lib/admin-auth";
import { getProducts } from "../../../../lib/catalog";
import { getFaqs, getTestimonials, getVisitStats } from "../../../../lib/site-store";

export async function GET() {
  if (!verifySession((await cookies()).get(adminCookieName)?.value || "")) {
    return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
  }

  const [products, testimonials, faqs, visits] = await Promise.all([
    getProducts(),
    getTestimonials(),
    getFaqs(),
    getVisitStats(),
  ]);

  return NextResponse.json({
    counts: {
      products: products.length,
      testimonials: testimonials.length,
      faqs: faqs.length,
    },
    visits,
  });
}
