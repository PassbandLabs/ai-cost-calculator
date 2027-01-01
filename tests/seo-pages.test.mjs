import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { buildSeoPages, loadCanonicalCatalog } from "../scripts/build-seo-pages.mjs";
import {
  PricingCheckError,
  assertPageBindings,
  getModel,
  resolveCatalog,
} from "../scripts/lib/pricing.mjs";
import { PAGE_DEFS } from "../scripts/lib/pages.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BUILD_DATE = "2027-01-01";

test("build check fails when a page references a missing model id", () => {
  const catalog = loadCanonicalCatalog(BUILD_DATE);
  assert.throws(
    () =>
      assertPageBindings(catalog, [
        { slug: "/pricing/broken", bindings: [{ kind: "model", id: "not-a-real-model" }] },
      ]),
    (err) => err instanceof PricingCheckError && /Missing model id: not-a-real-model/.test(err.message)
  );
});

test("build check fails when a required field is missing", () => {
  const raw = JSON.parse(fs.readFileSync(path.join(root, "data", "canonical-pricing.json"), "utf8"));
  const google = raw.providers.find((p) => p.id === "google");
  const flash = google.api_models.find((m) => m.id === "gemini-3.8-flash");
  delete flash.output_usd_per_1m;
  const catalog = resolveCatalog(raw, BUILD_DATE);
  assert.throws(
    () => assertPageBindings(catalog, PAGE_DEFS),
    (err) => err instanceof PricingCheckError && /gemini-3.8-flash is missing field: output_usd_per_1m/.test(err.message)
  );
});

test("Gemini 3.8 Flash delta is applied on 2027-01-01", () => {
  const catalog = loadCanonicalCatalog(BUILD_DATE);
  const flash = getModel(catalog, "gemini-3.8-flash");
  assert.equal(flash._base_input_usd_per_1m, 0.75);
  assert.equal(flash.input_usd_per_1m, 1.5);
  assert.equal(flash.output_usd_per_1m, 7.5);
});

test("expired promo deltas are dropped", () => {
  const catalog = loadCanonicalCatalog(BUILD_DATE);
  const dropped = catalog.dropped_promos.map((d) => d.id);
  assert.ok(dropped.includes("copilot-fusion-promo"));
  assert.ok(dropped.includes("chatgpt-business-fast-mode-promo"));
});

test("each SEO page contains at least one computed number from pricing data", () => {
  const { pages } = buildSeoPages({ buildDate: BUILD_DATE, write: false });
  const bySlug = Object.fromEntries(pages.map((p) => [p.slug, p]));

  const expectations = [
    ["/pricing/gemini-3-8-flash-price-increase-2027", "$900.00"],
    ["/pricing/claude-fable-5-2-cost-per-1m-tokens", "$2,080.00"],
    ["/pricing/claude-opus-5-6-cost-per-1m-tokens", "$1,040.00"],
    ["/pricing/claude-haiku-5-5-cost-per-1m-tokens", "$45.50"],
    ["/pricing/gpt-6-3-astra-cost-per-1m-tokens", "$1,600.00"],
    ["/pricing/grok-4-7-api-cost-per-1m-tokens", "$500.00"],
    ["/compare/claude-opus-5-6-vs-gpt-6-3-astra-cost", "$1,040.00"],
    ["/compare/claude-sonnet-5-6-vs-gpt-6-2-sol-cost", "$450.00"],
    ["/compare/gemini-3-8-flash-vs-claude-haiku-5-5-cost", "$900.00"],
    ["/compare/claude-fable-5-2-vs-gemini-4-carbon-cost", "$800.00"],
  ];

  for (const [slug, needle] of expectations) {
    const page = bySlug[slug];
    assert.ok(page, "missing page " + slug);
    assert.match(page.html, new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(page.html, /rel="canonical"/);
    assert.match(page.html, /application\/ld\+json/);
    assert.match(page.html, /data-theme-toggle/);
    assert.match(page.html, /passbandlabs\.gumroad\.com\/l\/flxtah/);
    assert.doesNotMatch(page.html, /%%/);
  }
});

test("canonical model ids helium, hydrogen, and claude-haiku-5.5-long resolve", () => {
  const catalog = loadCanonicalCatalog(BUILD_DATE);
  assert.equal(getModel(catalog, "helium").input_usd_per_1m, 1.5);
  assert.equal(getModel(catalog, "hydrogen").output_usd_per_1m, 7.5);
  assert.equal(getModel(catalog, "claude-haiku-5.5-long").input_usd_per_1m, 0.5);
});
