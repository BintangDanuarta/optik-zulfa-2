import assert from "node:assert/strict";

const origin = new URL(process.argv[2] || "http://127.0.0.1:3000");
const canonical = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://optik-zulfa2.my.id");

async function get(path) {
  const response = await fetch(new URL(path, origin), {
    signal: AbortSignal.timeout(15000),
    redirect: "manual",
  });
  assert.equal(response.status, 200, path);
  return response.text();
}

const robots = await get("/robots.txt");
assert.ok(robots.includes(new URL("/sitemap.xml", canonical).href));
const xml = await get("/sitemap.xml");
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url));
const paths = new Set(urls.map((url) => url.pathname));
assert.equal(paths.size, urls.length, "Duplicate sitemap entry");
for (const path of ["/", "/promo-150rb", "/periksa-mata-gratis", "/koleksi", "/kopkar", "/asuransi-pt", "/jelajah-3d", "/artikel"]) {
  assert.ok(paths.has(path), path);
}
const titles = new Set();
for (const url of urls) {
  assert.equal(url.origin, canonical.origin);
  const path = url.pathname;
  assert.doesNotMatch(path, /^\/(admin|api)(\/|$)/);
  const html = await get(path);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), path + " title");
  titles.add(title);
  assert.match(html, /<meta name="description" content="[^"]+"/);
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/);
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, path + " h1");
  for (const pattern of [/rel="canonical" href="([^"]+)"/g, /property="og:url" content="([^"]+)"/g]) {
    const actual = [...html.matchAll(pattern)].map(([, value]) => new URL(value).href);
    assert.deepEqual(actual, [url.href], path + " " + pattern);
  }
  const graphs = [...html.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/gs)]
    .flatMap(([, value]) => JSON.parse(value))
    .flatMap((item) => item["@graph"] || item);
  const types = graphs.map((item) => item["@type"]);
  assert.ok(types.includes("Optician"), path + " local business");
  assert.equal(types.includes("FAQPage"), path === "/", path + " FAQ");
  if (path.startsWith("/artikel/")) {
    assert.ok(types.includes("BlogPosting") && types.includes("BreadcrumbList"), path);
  }
  console.log("OK", path);
}
console.log(urls.length, "URLs passed");
