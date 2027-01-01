#!/usr/bin/env node
/**
 * Vendor PassbandLabs/ai-pricing-and-limits data/pricing.json into this repo.
 * Usage: node scripts/sync-canonical-pricing.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CANONICAL_RAW_URL } from "./lib/pricing.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dest = path.join(root, "data", "canonical-pricing.json");

const res = await fetch(CANONICAL_RAW_URL, { headers: { "user-agent": "passband-ai-cost-calculator" } });
if (!res.ok) {
  console.error("Failed to fetch canonical pricing.json:", res.status, res.statusText);
  process.exit(1);
}
const text = await res.text();
const parsed = JSON.parse(text);
if (!Array.isArray(parsed.providers)) {
  console.error("Fetched file is missing providers[]");
  process.exit(1);
}
fs.writeFileSync(dest, JSON.stringify(parsed, null, 2) + "\n");
console.log("Wrote", dest, "updated_at=" + parsed.updated_at);
