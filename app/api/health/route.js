export const dynamic = "force-dynamic";

export function GET() {
  return new Response(process.env.RELEASE_SHA || "local", {
    headers: { "Cache-Control": "no-store" },
  });
}
