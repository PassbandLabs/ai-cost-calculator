# Passband Labs AI Cost Calculator

Four browser calculators for AI subscription and API spend. Nothing is uploaded. Prices live in [`data/pricing.json`](data/pricing.json) (updated 2026-12-24).

## Tools

| Page | What it does |
| --- | --- |
| [`index.html`](index.html) | Full stack. Pick plans, import CSV or JSON, see monthly and yearly spend, overlaps, and cost per hour saved. |
| [`ai-coding-stack-cost.html`](ai-coding-stack-cost.html) | Coding seats (Claude, ChatGPT, Copilot, Windsurf, Replit) plus direct API spend and overlap warnings. |
| [`api-vs-subscription.html`](api-vs-subscription.html) | Break-even between token rates and flat $20 / $100 / $200 subscriptions. |
| [`multi-agent-stack-cost.html`](multi-agent-stack-cost.html) | Solo operator stack split across seats, API, and local hardware. |
| [`pricing/`](pricing/) | Programmatic SEO pricing and comparison pages. Rates are computed at build time from the canonical tracker. |

Pro Bundle checkout is **$24**: <https://passbandlabs.gumroad.com/l/vnsos>. Spend Tracker is $9: <https://passbandlabs.gumroad.com/l/dldrdm>. The storefront is <https://passbandlabs.gumroad.com/>. Same host, other product slugs: `tscro`, `vbydut`, `lpxsqd`, `sdrakh`.

## Pricing file

`data/pricing.json` is the rate card. `updated_at` is `2026-12-24`. Each provider has:

- `source_url` (and `api_source_url` when the API page differs)
- `plans`: consumer tiers with `price_monthly_usd`, optional `price_monthly_max_usd` for a published range, and optional `price_annual_monthly_usd` when annual billing is cheaper
- `limits.quota_reset` and short notes
- `api_models`: `input_per_million_usd` and `output_per_million_usd`
- `sample_monthly_spend_usd` on usage rows (a starting figure, not a list price)

Verified rates in that file (Anthropic API & Cursor/Grok Build verified 2026-12-24; other providers checked 2026-12-21):

- OpenAI: Free $0, Go $8, Plus $20, Pro $100–$500, Business $20–$25. API: GPT-6.3 Astra $8/$40, GPT-6.2 Sol $2/$10, GPT-6 Luna $0.10/$0.50 per 1M tokens.
- Anthropic: Free $0, Pro $20 or $17/mo annual, Max $100, Ultra $200, Team $20–$125. API: Fable 5.2 $8/$40, Opus 5.6 & 5.5 $4/$20, Sonnet 5.6 & 5.5 $2/$10, Haiku 5.5 $0.10/$0.50 (<=100K) or $0.50/$2.50 (>100K) per 1M tokens.
- Google Gemini API: Carbon $4/$20, Neon $3/$15, Helium and Hydrogen $1.50/$7.50 per 1M.
- xAI / Grok Build (The X Subscription): Free $0, Plus $8/mo ($80/yr), Premium $30/mo ($300/yr), Super $100/mo ($1,000/yr), Ultra $200/mo ($2,000/yr); Teams $30/$100/$200 per seat/mo (monthly only). Grok 4.7 API $2/$6 per 1M.
- Perplexity: Free $0, Pro $17/mo billed annually, Max $167/mo billed annually.
- GitHub Copilot: Free $0, Pro $10, Pro+ $39, Max $100.
- Notion: Free $0, Plus $10, Business $20.
- OpenRouter is usage-based. Legacy Cursor plans (existing customers only): Hobby $0, Start (India) INR 649/mo, Pro $20/mo, Pro+ $60/mo, Ultra $200/mo, Teams Standard $40/seat/mo, Teams Premium $120/seat/mo.

`calc.js` and the three micro-tool pages fetch `data/pricing.json`. If that fetch fails (including a `file://` open), they use `data/pricing.fallback.js`, which is the same catalog. Edit the JSON, then regenerate the fallback:

```bash
node --input-type=module -e '
import fs from "fs";
const data = fs.readFileSync("data/pricing.json", "utf8");
JSON.parse(data);
fs.writeFileSync("data/pricing.fallback.js",
  "/* Generated from data/pricing.json. Do not edit by hand. */\n" +
  "(function (root) {\n  root.PASSBAND_PRICING = " + data.trim() + ";\n})(typeof globalThis !== \"undefined\" ? globalThis : this);\n");
'
```

## Canonical SEO pricing pages

The `/pricing/*` and `/compare/*` guides read [`data/canonical-pricing.json`](data/canonical-pricing.json), vendored from [PassbandLabs/ai-pricing-and-limits](https://github.com/PassbandLabs/ai-pricing-and-limits) `data/pricing.json`. Refresh that file, then rebuild:

```bash
npm run sync-pricing
npm run build
npm test
```

The build applies scheduled deltas whose `effective_on` date has arrived (including the 2027-01-01 Gemini 3.8 Flash doubling) and fails if a page references a missing model id or field.

## Local preview

```bash
python3 -m http.server 4173
```

Open <http://127.0.0.1:4173/>. A static server is required for the module on the full-stack page. The other pages also work from `file://` via the embedded catalog.

## Analytics

Each page loads Vercel Web Analytics (`/_vercel/insights/script.js`) and queues `window.va` before that script arrives.

- `tool_completed` fires after a pause in a real calculation. `data.tool` is `full-stack`, `coding-stack`, `api-vs-subscription`, or `multi-agent`.
- `gumroad_cta_click` fires on a Gumroad link. `data.slug` is the product slug (`vnsos`, `dldrdm`) and `data.label` is the link text.

Enable Web Analytics on the Vercel project or those events have nowhere to land. The script 404s on a local static server; that is expected.

## License

[MIT](LICENSE), Passband Labs.
