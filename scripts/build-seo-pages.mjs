#!/usr/bin/env node
/**
 * Build programmatic SEO pages from vendored canonical pricing.json.
 * Fails if a page references a missing model id or field.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  PricingCheckError,
  assertHtmlReferences,
  assertPageBindings,
  resolveCatalog,
  todayIso,
} from "./lib/pricing.mjs";
import { PAGE_DEFS, buildIndexPage, buildPages } from "./lib/pages.mjs";
import { ORIGIN, layout } from "./lib/html.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BUILD_DATE = process.env.BUILD_DATE || todayIso();

export function loadCanonicalCatalog(buildDate = BUILD_DATE) {
  const file = path.join(root, "data", "canonical-pricing.json");
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  return resolveCatalog(raw, buildDate);
}

function writeFile(rel, contents) {
  const dest = path.join(root, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, contents);
}

function existingSitemapUrls() {
  return [
    { loc: ORIGIN + "/", priority: "1.0" },
    { loc: ORIGIN + "/audit.html", priority: "0.9" },
    { loc: ORIGIN + "/gemini-cache-impact.html", priority: "0.9" },
    { loc: ORIGIN + "/pricing-feed.html", priority: "0.8" },
    { loc: ORIGIN + "/ai-coding-stack-cost.html", priority: "0.8" },
    { loc: ORIGIN + "/api-vs-subscription.html", priority: "0.8" },
    { loc: ORIGIN + "/multi-agent-stack-cost.html", priority: "0.8" },
  ];
}

function writeSitemap(pages, buildDate) {
  const urls = [
    ...existingSitemapUrls(),
    { loc: ORIGIN + "/pricing/", priority: "0.9" },
    ...pages.map((page) => ({ loc: ORIGIN + page.slug, priority: "0.8" })),
  ];
  const body = urls
    .map(
      (url) => `  <url>
    <loc>${url.loc}</loc>
    <lastmod>${buildDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${url.priority}</priority>
  </url>`
    )
    .join("\n");
  writeFile(
    "sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`
  );
}

export function buildSeoPages({ buildDate = BUILD_DATE, write = true } = {}) {
  const catalog = loadCanonicalCatalog(buildDate);
  assertPageBindings(catalog, PAGE_DEFS);
  const pages = buildPages(catalog);
  const index = buildIndexPage(catalog, pages);

  const rendered = [];
  for (const page of [index, ...pages]) {
    const html = layout({
      title: page.title,
      description: page.description,
      canonicalPath: page.slug,
      jsonLdBlocks: page.jsonLdBlocks,
      body: page.body,
    });
    if (page.slug !== "/pricing/") {
      assertHtmlReferences(catalog, html, page.slug);
    }
    rendered.push({ ...page, html });
    if (write) writeFile(page.file, html);
  }

  if (write) writeSitemap(pages, buildDate);
  return { catalog, pages: rendered };
}

const isDirect = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) {
  try {
    const result = buildSeoPages();
    console.log(
      "Built",
      result.pages.length,
      "SEO pages for",
      BUILD_DATE,
      "with",
      result.catalog.applied_deltas.length,
      "applied deltas"
    );
  } catch (err) {
    if (err instanceof PricingCheckError) {
      console.error(err.message);
      process.exit(1);
    }
    throw err;
  }
}
