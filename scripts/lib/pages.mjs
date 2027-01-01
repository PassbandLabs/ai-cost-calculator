import {
  EDITORIAL,
  batchMultiplier,
  cacheHitRate,
  cachedInputMultiplier,
  cheaperPct,
  getDelta,
  getModel,
  getModifier,
  getOtherRate,
  getProvider,
  longContextRates,
  pct,
  requireLimit,
  savingsPct,
  tokenSpend,
  usd,
} from "./pricing.mjs";
import {
  AUDIT_URL,
  articleJsonLd,
  conversionBlock,
  faqJsonLd,
  offerJsonLd,
  relatedLinks,
  table,
} from "./html.mjs";

const TOKENIZER = EDITORIAL.claudeTokenizerFactor;
const US_GEO = EDITORIAL.anthropicUsGeoMultiplier;

function calcHref(params) {
  const q = new URLSearchParams(params);
  return "/api-vs-subscription.html?" + q.toString();
}

function ratePair(model) {
  return usd(model.input_usd_per_1m) + " / " + usd(model.output_usd_per_1m);
}

function modelAttr(id) {
  return `data-model-id="${id}"`;
}

export const PAGE_DEFS = [
  {
    slug: "/pricing/gemini-3-8-flash-price-increase-2027",
    file: "pricing/gemini-3-8-flash-price-increase-2027/index.html",
    query: "Gemini 3.8 Flash price increase 2027",
    bindings: [
      { kind: "model", id: "gemini-3.8-flash" },
      { kind: "model", id: "helium" },
      { kind: "model", id: "hydrogen" },
      { kind: "model", id: "gpt-6-luna" },
      { kind: "model", id: "claude-haiku-5.5" },
      { kind: "model", id: "claude-haiku-5.5-long" },
      { kind: "model", id: "intellect-4" },
      { kind: "delta", provider: "google", id: "gemini-3.8-flash-price-increase" },
      { kind: "modifier", provider: "google", id: "batch", fields: ["discount_fraction"] },
      { kind: "limit", provider: "google", field: "context_tokens_max" },
      { kind: "limit", provider: "openai", field: "short_context_tokens_max" },
    ],
  },
  {
    slug: "/pricing/claude-fable-5-2-cost-per-1m-tokens",
    file: "pricing/claude-fable-5-2-cost-per-1m-tokens/index.html",
    query: "Claude Fable 5.2 cost per 1M tokens",
    bindings: [
      {
        kind: "model",
        id: "claude-fable-5.2",
        fields: [
          "id",
          "input_usd_per_1m",
          "output_usd_per_1m",
          "cache_write_5m_usd_per_1m",
          "cache_write_1h_usd_per_1m",
          "cache_hit_usd_per_1m",
          "fast_input_usd_per_1m",
          "fast_output_usd_per_1m",
        ],
      },
      { kind: "modifier", provider: "anthropic", id: "batch", fields: ["discount_fraction"] },
      { kind: "limit", provider: "anthropic", field: "context_tokens_max" },
    ],
  },
  {
    slug: "/pricing/claude-opus-5-6-cost-per-1m-tokens",
    file: "pricing/claude-opus-5-6-cost-per-1m-tokens/index.html",
    query: "Claude Opus 5.6 cost per 1M tokens",
    bindings: [
      {
        kind: "model",
        id: "claude-opus-5.6",
        fields: [
          "id",
          "input_usd_per_1m",
          "output_usd_per_1m",
          "cache_write_5m_usd_per_1m",
          "cache_write_1h_usd_per_1m",
          "cache_hit_usd_per_1m",
          "fast_input_usd_per_1m",
          "fast_output_usd_per_1m",
        ],
      },
      { kind: "model", id: "claude-opus-5.5" },
      { kind: "modifier", provider: "anthropic", id: "batch", fields: ["discount_fraction"] },
      { kind: "limit", provider: "anthropic", field: "context_tokens_max" },
    ],
  },
  {
    slug: "/pricing/claude-haiku-5-5-cost-per-1m-tokens",
    file: "pricing/claude-haiku-5-5-cost-per-1m-tokens/index.html",
    query: "Claude Haiku 5.5 cost per 1M tokens",
    bindings: [
      {
        kind: "model",
        id: "claude-haiku-5.5",
        fields: ["id", "input_usd_per_1m", "output_usd_per_1m", "cache_hit_usd_per_1m"],
      },
      {
        kind: "model",
        id: "claude-haiku-5.5-long",
        fields: ["id", "input_usd_per_1m", "output_usd_per_1m", "cache_hit_usd_per_1m"],
      },
      { kind: "modifier", provider: "anthropic", id: "batch", fields: ["discount_fraction"] },
      { kind: "modifier", provider: "anthropic", id: "haiku-long-prompt", fields: ["multiplier"] },
    ],
  },
  {
    slug: "/pricing/gpt-6-3-astra-cost-per-1m-tokens",
    file: "pricing/gpt-6-3-astra-cost-per-1m-tokens/index.html",
    query: "GPT-6.3 Astra cost per 1M tokens",
    bindings: [
      { kind: "model", id: "gpt-6.3-astra" },
      { kind: "modifier", provider: "openai", id: "long-context", fields: ["input_multiplier", "output_multiplier"] },
      { kind: "modifier", provider: "openai", id: "cached-input", fields: ["discount_fraction"] },
      { kind: "modifier", provider: "openai", id: "batch", fields: ["discount_fraction"] },
      { kind: "limit", provider: "openai", field: "short_context_tokens_max" },
    ],
  },
  {
    slug: "/pricing/grok-4-7-api-cost-per-1m-tokens",
    file: "pricing/grok-4-7-api-cost-per-1m-tokens/index.html",
    query: "Grok 4.7 API cost per 1M tokens",
    bindings: [
      { kind: "model", id: "grok-4.7", fields: ["id", "input_usd_per_1m", "output_usd_per_1m", "context_tokens"] },
      { kind: "other_rate", id: "voice-sts", fields: ["id", "usd", "unit"] },
      { kind: "model", id: "claude-sonnet-5.6" },
      { kind: "model", id: "gpt-6.2-sol" },
    ],
  },
  {
    slug: "/compare/claude-opus-5-6-vs-gpt-6-3-astra-cost",
    file: "compare/claude-opus-5-6-vs-gpt-6-3-astra-cost/index.html",
    query: "Claude Opus 5.6 vs GPT-6.3 Astra cost per 1M tokens",
    bindings: [
      { kind: "model", id: "claude-opus-5.6", fields: ["id", "input_usd_per_1m", "output_usd_per_1m", "cache_hit_usd_per_1m"] },
      { kind: "model", id: "gpt-6.3-astra" },
      { kind: "modifier", provider: "openai", id: "long-context", fields: ["input_multiplier", "output_multiplier"] },
      { kind: "modifier", provider: "openai", id: "cached-input", fields: ["discount_fraction"] },
      { kind: "modifier", provider: "anthropic", id: "batch", fields: ["discount_fraction"] },
      { kind: "modifier", provider: "openai", id: "batch", fields: ["discount_fraction"] },
      { kind: "limit", provider: "anthropic", field: "context_tokens_max" },
      { kind: "limit", provider: "openai", field: "short_context_tokens_max" },
    ],
  },
  {
    slug: "/compare/claude-sonnet-5-6-vs-gpt-6-2-sol-cost",
    file: "compare/claude-sonnet-5-6-vs-gpt-6-2-sol-cost/index.html",
    query: "Claude Sonnet 5.6 vs GPT-6.2 Sol cost per 1M tokens",
    bindings: [
      { kind: "model", id: "claude-sonnet-5.6", fields: ["id", "input_usd_per_1m", "output_usd_per_1m", "cache_hit_usd_per_1m"] },
      { kind: "model", id: "gpt-6.2-sol" },
      { kind: "modifier", provider: "openai", id: "long-context", fields: ["input_multiplier", "output_multiplier"] },
      { kind: "modifier", provider: "openai", id: "cached-input", fields: ["discount_fraction"] },
      { kind: "delta", provider: "openai", id: "openai-ultrafast-promo" },
      { kind: "limit", provider: "openai", field: "short_context_tokens_max" },
    ],
  },
  {
    slug: "/compare/gemini-3-8-flash-vs-claude-haiku-5-5-cost",
    file: "compare/gemini-3-8-flash-vs-claude-haiku-5-5-cost/index.html",
    query: "Gemini 3.8 Flash vs Claude Haiku 5.5 cost per 1M tokens",
    bindings: [
      { kind: "model", id: "gemini-3.8-flash" },
      { kind: "model", id: "claude-haiku-5.5" },
      { kind: "model", id: "claude-haiku-5.5-long" },
      { kind: "delta", provider: "google", id: "gemini-3.8-flash-price-increase" },
      { kind: "limit", provider: "google", field: "context_tokens_max" },
    ],
  },
  {
    slug: "/compare/claude-fable-5-2-vs-gemini-4-carbon-cost",
    file: "compare/claude-fable-5-2-vs-gemini-4-carbon-cost/index.html",
    query: "Claude Fable 5.2 vs Gemini 4 Carbon cost per 1M tokens",
    bindings: [
      {
        kind: "model",
        id: "claude-fable-5.2",
        fields: [
          "id",
          "input_usd_per_1m",
          "output_usd_per_1m",
          "cache_hit_usd_per_1m",
          "fast_input_usd_per_1m",
          "fast_output_usd_per_1m",
        ],
      },
      { kind: "model", id: "gemini-4-carbon" },
      { kind: "modifier", provider: "google", id: "batch", fields: ["discount_fraction"] },
      { kind: "modifier", provider: "google", id: "priority", fields: ["multiplier"] },
      { kind: "modifier", provider: "google", id: "cache-read", fields: ["discount_fraction"] },
      { kind: "delta", provider: "google", id: "cache-write-price" },
      { kind: "limit", provider: "google", field: "context_tokens_max" },
      { kind: "limit", provider: "anthropic", field: "context_tokens_max" },
    ],
  },
];

function ctx(catalog) {
  const flash = getModel(catalog, "gemini-3.8-flash");
  const helium = getModel(catalog, "helium");
  const hydrogen = getModel(catalog, "hydrogen");
  const luna = getModel(catalog, "gpt-6-luna");
  const haiku = getModel(catalog, "claude-haiku-5.5");
  const haikuLong = getModel(catalog, "claude-haiku-5.5-long");
  const fable = getModel(catalog, "claude-fable-5.2");
  const opus = getModel(catalog, "claude-opus-5.6");
  const opus55 = getModel(catalog, "claude-opus-5.5");
  const sonnet = getModel(catalog, "claude-sonnet-5.6");
  const astra = getModel(catalog, "gpt-6.3-astra");
  const sol = getModel(catalog, "gpt-6.2-sol");
  const grok = getModel(catalog, "grok-4.7");
  const carbon = getModel(catalog, "gemini-4-carbon");
  const intellect = getModel(catalog, "intellect-4");
  const voice = getOtherRate(catalog, "voice-sts");
  const flashDelta = getDelta(catalog, "google", "gemini-3.8-flash-price-increase");
  const google = getProvider(catalog, "google");
  return {
    catalog,
    flash,
    helium,
    hydrogen,
    luna,
    haiku,
    haikuLong,
    fable,
    opus,
    opus55,
    sonnet,
    astra,
    sol,
    grok,
    carbon,
    intellect,
    voice,
    flashDelta,
    google,
    anthropicBatch: batchMultiplier(catalog, "anthropic"),
    openaiBatch: batchMultiplier(catalog, "openai"),
    googleBatch: batchMultiplier(catalog, "google"),
    openaiCache: cachedInputMultiplier(catalog, "openai"),
    googleCache: cachedInputMultiplier(catalog, "google"),
    googlePriority: Number(getModifier(catalog, "google", "priority", ["multiplier"]).multiplier),
    astraLong: longContextRates(catalog, astra),
    solLong: longContextRates(catalog, sol),
    googleCtx: requireLimit(catalog, "google", "context_tokens_max"),
    anthropicCtx: requireLimit(catalog, "anthropic", "context_tokens_max"),
    openaiShort: requireLimit(catalog, "openai", "short_context_tokens_max"),
    haikuCliff: Number(getModifier(catalog, "anthropic", "haiku-long-prompt", ["multiplier"]).multiplier),
    ultrafast: getDelta(catalog, "openai", "openai-ultrafast-promo"),
    cacheWrite: getDelta(catalog, "google", "cache-write-price"),
  };
}

function page1(c) {
  const beforeIn = c.flash._base_input_usd_per_1m;
  const beforeOut = c.flash._base_output_usd_per_1m;
  const afterIn = c.flash.input_usd_per_1m;
  const afterOut = c.flash.output_usd_per_1m;
  const rows = [
    [10, 10],
    [50, 50],
    [100, 100],
    [100, 25],
  ].map(([inn, out]) => {
    const before = tokenSpend(inn, out, beforeIn, beforeOut);
    const after = tokenSpend(inn, out, afterIn, afterOut);
    const delta = after - before;
    const change = before ? (delta / before) * 100 : 0;
    const label =
      inn === 100 && out === 25
        ? "100M input + 25M output (4:1 ratio)"
        : inn + "M input + " + out + "M output";
    return [
      label,
      usd(before),
      usd(after),
      "+" + usd(delta) + " (+" + pct(change, 0) + ")",
    ];
  });
  const flash100 = tokenSpend(100, 100, afterIn, afterOut);
  const luna100 = tokenSpend(100, 100, c.luna.input_usd_per_1m, c.luna.output_usd_per_1m);
  const haiku100 = tokenSpend(100, 100, c.haiku.input_usd_per_1m, c.haiku.output_usd_per_1m);
  const haikuTok = tokenSpend(100 * TOKENIZER, 100 * TOKENIZER, c.haiku.input_usd_per_1m, c.haiku.output_usd_per_1m);
  const haikuLong100 = tokenSpend(100, 100, c.haikuLong.input_usd_per_1m, c.haikuLong.output_usd_per_1m);
  const lunaSave = cheaperPct(flash100, luna100);
  const haikuSave = cheaperPct(flash100, haiku100);
  const haikuLongSave = cheaperPct(flash100, haikuLong100);
  const batch = c.googleBatch;
  const title = "Gemini 3.8 Flash Price Increase 2027: Exact Token Cost Math";
  const description =
    "Gemini 3.8 Flash doubles from " +
    usd(beforeIn) +
    "/" +
    usd(beforeOut) +
    " to " +
    usd(afterIn) +
    "/" +
    usd(afterOut) +
    " per 1M tokens on Jan 1, 2027. See exact 10M–100M spend impact and migration options.";

  const body = `
    <section class="hero">
      <div class="eyebrow warn">Effective ${c.flashDelta.effective_on} · Canonical pricing.json</div>
      <h1>Gemini 3.8 Flash Price Increase 2027: Exact Token Cost Impact</h1>
      <p class="subtitle">
        Effective <strong>${c.flashDelta.effective_on}</strong>, Google is doubling API rates for
        <strong ${modelAttr("gemini-3.8-flash")}>Gemini 3.8 Flash</strong> per the official
        <a href="https://ai.google.dev/gemini-api/docs/pricing">Google Gemini API pricing documentation</a>
        (canonical PassbandLabs/ai-pricing-and-limits). Input pricing rises from
        <strong>${usd(beforeIn)} to ${usd(afterIn)} per 1M tokens</strong>, and output pricing rises from
        <strong>${usd(beforeOut)} to ${usd(afterOut)} per 1M tokens</strong>.
      </p>
    </section>
    <section class="card">
      <h2>Before vs. after rate breakdown (effective Jan 1, 2027)</h2>
      ${table(
        [
          "Volume tier (input + output)",
          "Through Dec 31, 2026 (" + usd(beforeIn) + " / " + usd(beforeOut) + ")",
          "Starting Jan 1, 2027 (" + usd(afterIn) + " / " + usd(afterOut) + ")",
          "Net monthly increase",
        ],
        rows
      )}
    </section>
    <section class="card">
      <h2>Migration and alternative model benchmarks</h2>
      <p>
        At ${usd(afterIn)}/${usd(afterOut)} per 1M tokens, Gemini 3.8 Flash matches the list price of
        <strong ${modelAttr("helium")}>Helium</strong> and <strong ${modelAttr("hydrogen")}>Hydrogen</strong>
        (${ratePair(c.helium)} per 1M tokens, ${Math.round(c.googleCtx / 1e6)}M context window,
        ${pct((1 - batch) * 100, 0)} Batch/Flex discount). Teams staying inside the Google ecosystem
        gain newer architecture at identical unit cost.
      </p>
      <p>For workloads that rely on sub-dollar Flash economics, current alternatives offer steep reductions:</p>
      <ul class="seo-list">
        <li>
          <strong ${modelAttr("gpt-6-luna")}>GPT-6 Luna:</strong>
          <strong>${usd(c.luna.input_usd_per_1m)} input / ${usd(c.luna.output_usd_per_1m)} output</strong>
          per 1M tokens (≤${Math.round(c.openaiShort / 1000)}K context) via
          <a href="https://developers.openai.com/api/docs/pricing">OpenAI API pricing</a>
          — <strong>${pct(lunaSave)} cheaper</strong> than post-increase Gemini 3.8 Flash
          (${usd(luna100)} vs. ${usd(flash100)} for 100M in + 100M out).
        </li>
        <li>
          <strong ${modelAttr("claude-haiku-5.5")}>Claude Haiku 5.5 (≤100K prompts):</strong>
          <strong>${usd(c.haiku.input_usd_per_1m)} input / ${usd(c.haiku.output_usd_per_1m)} output</strong>
          per MTok via <a href="https://platform.claude.com/docs/en/about-claude/pricing">Anthropic Claude pricing</a>
          — <strong>${pct(haikuSave)} cheaper</strong> on list rates, or
          ~${usd(haikuTok)} vs. ${usd(flash100)} after accounting for Claude's ~30% tokenizer overhead.
        </li>
        <li>
          <strong ${modelAttr("claude-haiku-5.5-long")}>Claude Haiku 5.5 (&gt;100K prompts):</strong>
          <strong>${usd(c.haikuLong.input_usd_per_1m)} input / ${usd(c.haikuLong.output_usd_per_1m)} output</strong>
          per MTok — still <strong>${pct(haikuLongSave)} cheaper</strong> on list rates
          (${usd(haikuLong100)} vs. ${usd(flash100)} for 100M in + 100M out).
        </li>
        <li>
          <strong ${modelAttr("intellect-4")}>OpenRouter INTELLECT-4:</strong>
          lists at <strong>${usd(c.intellect.input_usd_per_1m)} / ${usd(c.intellect.output_usd_per_1m)}</strong>
          per 1M tokens via <a href="https://openrouter.ai/models">OpenRouter models</a>.
          Mistral 5 Flash is omitted here because its promotional rate expired on December 31, 2026
          and the canonical snapshot does not publish a post-promo replacement rate.
        </li>
      </ul>
    </section>
    ${relatedLinks([
      { href: "/compare/gemini-3-8-flash-vs-claude-haiku-5-5-cost", label: "Gemini 3.8 Flash vs Claude Haiku 5.5" },
      { href: "/pricing/claude-haiku-5-5-cost-per-1m-tokens", label: "Claude Haiku 5.5 cost per 1M tokens" },
      { href: "/pricing/", label: "All pricing guides" },
    ])}
    ${conversionBlock({
      calculatorHref: calcHref({ model: "gemini-helium" }),
      calculatorLabel: "Model Helium rates",
    })}
  `;

  return {
    title,
    description,
    body,
    computed: { flash100, afterIn, afterOut, lunaSave },
    faqs: [
      {
        q: "When did Gemini 3.8 Flash prices double?",
        a: "On " + c.flashDelta.effective_on + ", input moved from " + usd(beforeIn) + " to " + usd(afterIn) + " and output from " + usd(beforeOut) + " to " + usd(afterOut) + " per 1M tokens.",
      },
    ],
    offerPrice: afterIn,
    offerUnit: "USD per 1M input tokens after the 2027-01-01 increase",
  };
}

function page2(c) {
  const m = c.fable;
  const batchIn = m.input_usd_per_1m * c.anthropicBatch;
  const batchOut = m.output_usd_per_1m * c.anthropicBatch;
  const usIn = m.input_usd_per_1m * US_GEO;
  const usOut = m.output_usd_per_1m * US_GEO;
  const uncached = tokenSpend(100 * TOKENIZER, 20 * TOKENIZER, m.input_usd_per_1m, m.output_usd_per_1m);
  const nominal = tokenSpend(100, 20, m.input_usd_per_1m, m.output_usd_per_1m);
  const cacheHit = cacheHitRate(m);
  const cachedInput = 100 * TOKENIZER * 0.1 * m.input_usd_per_1m + 100 * TOKENIZER * 0.9 * cacheHit;
  const title = "Claude Fable 5.2 Pricing: Cost per 1M Tokens & Cache Math";
  const description =
    "Claude Fable 5.2 costs " +
    usd(m.input_usd_per_1m).replace(".00", "") +
    " input and " +
    usd(m.output_usd_per_1m).replace(".00", "") +
    " output per MTok with a 1M context window, " +
    (cacheHit / m.input_usd_per_1m).toFixed(3).replace(/0+$/, "").replace(/\.$/, "") +
    "x cache reads, and ~30% tokenizer overhead. Full cost breakdown.";
  const cacheMult = cacheHit / m.input_usd_per_1m;

  const body = `
    <section class="hero">
      <div class="eyebrow">Anthropic · Canonical rate card</div>
      <h1>Claude Fable 5.2 Cost per 1M Tokens</h1>
      <p class="subtitle">
        Per <a href="https://platform.claude.com/docs/en/about-claude/pricing">Anthropic's official pricing schedule</a>,
        <strong ${modelAttr("claude-fable-5.2")}>Claude Fable 5.2</strong> is priced at
        ${usd(m.input_usd_per_1m)} per 1M input tokens and ${usd(m.output_usd_per_1m)} per 1M output tokens
        across its full ${Math.round(c.anthropicCtx / 1e6)}M context window with no long-context surcharge.
      </p>
    </section>
    <section class="card">
      <h2>Core pricing and multipliers</h2>
      ${table(
        ["Pricing parameter", "Rate / multiplier", "Effective cost per MTok"],
        [
          ["Standard input (up to 1M context)", usd(m.input_usd_per_1m) + " / MTok", usd(m.input_usd_per_1m)],
          ["Standard output", usd(m.output_usd_per_1m) + " / MTok", usd(m.output_usd_per_1m)],
          ["Batch API (" + pct((1 - c.anthropicBatch) * 100, 0) + " discount)", c.anthropicBatch + "x", usd(batchIn) + " in / " + usd(batchOut) + " out"],
          ["Prompt cache write (5-min TTL)", (m.cache_write_5m_usd_per_1m / m.input_usd_per_1m).toFixed(2) + "x input", usd(m.cache_write_5m_usd_per_1m)],
          ["Prompt cache write (1-hour TTL)", (m.cache_write_1h_usd_per_1m / m.input_usd_per_1m).toFixed(1) + "x input", usd(m.cache_write_1h_usd_per_1m)],
          ["Prompt cache hit (read)", cacheMult.toFixed(3) + "x input", usd(cacheHit)],
          ['US-only inference (inference_geo="us")', US_GEO + "x editorial", usd(usIn) + " in / " + usd(usOut) + " out"],
          ["Fast mode", (m.fast_input_usd_per_1m / m.input_usd_per_1m).toFixed(1) + "x", usd(m.fast_input_usd_per_1m) + " in / " + usd(m.fast_output_usd_per_1m) + " out"],
        ]
      )}
      <p class="muted seo-note">US-only inference 1.1x and Claude 4.7+ ~30% tokenizer overhead are editorial notes. They are not fields in data/pricing.json. Base token, cache, batch, and Fast mode rates are computed from the canonical snapshot.</p>
    </section>
    <section class="card">
      <h2>Effective cost per 100M tokens (tokenizer overhead)</h2>
      <p>
        Because Claude 4.7+ models use a tokenizer that produces ~30% more tokens than legacy tokenizers
        on identical English and code payloads, a workload that measures 100M tokens on a standard tokenizer
        consumes roughly 130M Claude tokens:
      </p>
      <ul class="seo-list">
        <li>
          <strong>100M normalized input + 20M normalized output (uncached):</strong>
          130M × ${usd(m.input_usd_per_1m)} + 26M × ${usd(m.output_usd_per_1m)} =
          <strong>${usd(uncached)}</strong> (vs. ${usd(nominal)} nominal list math).
        </li>
        <li>
          <strong>90% cache hit rate on 100M normalized input (130M Claude tokens):</strong>
          13M uncached (${usd(13 * m.input_usd_per_1m)}) + 117M cache reads at ${usd(cacheHit)}/MTok
          (${usd(117 * cacheHit)}) = <strong>${usd(cachedInput)} input spend</strong>.
        </li>
      </ul>
    </section>
    ${relatedLinks([
      { href: "/pricing/claude-opus-5-6-cost-per-1m-tokens", label: "Claude Opus 5.6 cost per 1M tokens" },
      { href: "/pricing/claude-haiku-5-5-cost-per-1m-tokens", label: "Claude Haiku 5.5 cost per 1M tokens" },
      { href: "/compare/claude-fable-5-2-vs-gemini-4-carbon-cost", label: "Claude Fable 5.2 vs Gemini 4 Carbon" },
    ])}
    ${conversionBlock({
      calculatorHref: calcHref({ model: "claude-fable-5.2" }),
      calculatorLabel: "Calculate Fable 5.2 spend",
    })}
  `;

  return {
    title,
    description:
      "Claude Fable 5.2 costs " +
      usd(m.input_usd_per_1m) +
      " input and " +
      usd(m.output_usd_per_1m) +
      " output per MTok with a 1M context window, " +
      cacheMult.toFixed(3) +
      "x cache reads, and ~30% tokenizer overhead. Full cost breakdown.",
    body,
    computed: { uncached, cachedInput },
    faqs: [
      {
        q: "How much does Claude Fable 5.2 cost per 1M tokens?",
        a: "Claude Fable 5.2 lists at " + usd(m.input_usd_per_1m) + " input and " + usd(m.output_usd_per_1m) + " output per 1M tokens.",
      },
    ],
    offerPrice: m.input_usd_per_1m,
    offerUnit: "USD per 1M input tokens",
  };
}

function page3(c) {
  const m = c.opus;
  const batchIn = m.input_usd_per_1m * c.anthropicBatch;
  const batchOut = m.output_usd_per_1m * c.anthropicBatch;
  const cacheHit = cacheHitRate(m);
  const standard = tokenSpend(130, 26, m.input_usd_per_1m, m.output_usd_per_1m);
  const nominal = tokenSpend(100, 20, m.input_usd_per_1m, m.output_usd_per_1m);
  const batchTotal = standard * c.anthropicBatch;
  const uncachedIn = 130 * 0.15;
  const cachedIn = 130 * 0.85;
  const highCache = uncachedIn * m.input_usd_per_1m + cachedIn * cacheHit + 26 * m.output_usd_per_1m;
  const title = "Claude Opus 5.6 Pricing: Cost per 1M Tokens & Multipliers";
  const description =
    "Claude Opus 5.6 costs " +
    usd(m.input_usd_per_1m) +
    " input and " +
    usd(m.output_usd_per_1m) +
    " output per MTok with a 1M context window, 50% Batch discount, and " +
    (cacheHit / m.input_usd_per_1m).toFixed(2) +
    "x cache hits. See exact 100M token math.";

  const body = `
    <section class="hero">
      <div class="eyebrow">Anthropic · Canonical rate card</div>
      <h1>Claude Opus 5.6 Cost per 1M Tokens</h1>
      <p class="subtitle">
        <strong ${modelAttr("claude-opus-5.6")}>Claude Opus 5.6</strong> is priced at
        <strong>${usd(m.input_usd_per_1m)} per 1M input tokens</strong> and
        <strong>${usd(m.output_usd_per_1m)} per 1M output tokens</strong> per
        <a href="https://platform.claude.com/docs/en/about-claude/pricing">Anthropic's official pricing documentation</a>.
        Like <span ${modelAttr("claude-opus-5.5")}>Opus 5.5</span>
        (${ratePair(c.opus55)}), Opus 5.6 includes the full ${Math.round(c.anthropicCtx / 1e6)}M context window
        at standard rates with no long-context tier jump.
      </p>
    </section>
    <section class="card">
      <h2>Rate and multiplier schedule</h2>
      ${table(
        ["Pricing tier", "Multiplier", "Input cost / MTok", "Output cost / MTok"],
        [
          ["Standard API (up to 1M ctx)", "1.0x", usd(m.input_usd_per_1m), usd(m.output_usd_per_1m)],
          ["Batch API", c.anthropicBatch + "x", usd(batchIn), usd(batchOut)],
          ["Cache write (5-min / 1-hour)", (m.cache_write_5m_usd_per_1m / m.input_usd_per_1m).toFixed(2) + "x / " + (m.cache_write_1h_usd_per_1m / m.input_usd_per_1m).toFixed(1) + "x", usd(m.cache_write_5m_usd_per_1m) + " / " + usd(m.cache_write_1h_usd_per_1m), "—"],
          ["Cache hit (read)", (cacheHit / m.input_usd_per_1m).toFixed(2) + "x", usd(cacheHit), "—"],
          ['US-only inference (inference_geo="us")', US_GEO + "x editorial", usd(m.input_usd_per_1m * US_GEO), usd(m.output_usd_per_1m * US_GEO)],
          ["Fast mode", (m.fast_input_usd_per_1m / m.input_usd_per_1m).toFixed(1) + "x", usd(m.fast_input_usd_per_1m), usd(m.fast_output_usd_per_1m)],
        ]
      )}
    </section>
    <section class="card">
      <h2>100M token production cost scenarios</h2>
      <p>Factoring in the ~30% token count increase introduced in Claude 4.7+ tokenizers (100M baseline tokens = ~130M Claude tokens):</p>
      <ul class="seo-list">
        <li><strong>Standard synchronous workload (100M baseline in + 20M baseline out):</strong> 130M × ${usd(m.input_usd_per_1m)} + 26M × ${usd(m.output_usd_per_1m)} = <strong>${usd(standard)}</strong> (or ${usd(nominal)} before tokenizer adjustment).</li>
        <li><strong>Batch processing workload (${pct((1 - c.anthropicBatch) * 100, 0)} off):</strong> <strong>${usd(batchTotal)}</strong> adjusted (${usd(nominal * c.anthropicBatch)} nominal).</li>
        <li><strong>High-cache agent loop (130M input at 85% cache hit + 26M output):</strong> ${uncachedIn}M uncached (${usd(uncachedIn * m.input_usd_per_1m)}) + ${cachedIn}M cached at ${usd(cacheHit)} (${usd(cachedIn * cacheHit)}) + ${usd(26 * m.output_usd_per_1m)} output = <strong>${usd(highCache)} total</strong>.</li>
      </ul>
    </section>
    ${relatedLinks([
      { href: "/pricing/claude-fable-5-2-cost-per-1m-tokens", label: "Claude Fable 5.2 cost per 1M tokens" },
      { href: "/compare/claude-opus-5-6-vs-gpt-6-3-astra-cost", label: "Claude Opus 5.6 vs GPT-6.3 Astra" },
      { href: "/pricing/claude-haiku-5-5-cost-per-1m-tokens", label: "Claude Haiku 5.5 cost per 1M tokens" },
    ])}
    ${conversionBlock({
      calculatorHref: calcHref({ model: "claude-opus-5.6" }),
      calculatorLabel: "Compare Opus 5.6 in the calculator",
    })}
  `;

  return {
    title,
    description,
    body,
    computed: { standard, highCache },
    faqs: [
      {
        q: "How much does Claude Opus 5.6 cost per 1M tokens?",
        a: "Claude Opus 5.6 lists at " + usd(m.input_usd_per_1m) + " input and " + usd(m.output_usd_per_1m) + " output per 1M tokens.",
      },
    ],
    offerPrice: m.input_usd_per_1m,
    offerUnit: "USD per 1M input tokens",
  };
}

function page4(c) {
  const short = c.haiku;
  const long = c.haikuLong;
  const shortTotal = tokenSpend(130, 65, short.input_usd_per_1m, short.output_usd_per_1m);
  const longTotal = tokenSpend(130, 65, long.input_usd_per_1m, long.output_usd_per_1m);
  const jump = ((longTotal - shortTotal) / shortTotal) * 100;
  const expanded = 78000 * TOKENIZER;
  const title = "Claude Haiku 5.5 Pricing: Cost per 1M & >100K Context Cliff";
  const description =
    "Claude Haiku 5.5 costs " +
    usd(short.input_usd_per_1m) +
    "/" +
    usd(short.output_usd_per_1m) +
    " per MTok up to 100K tokens, then jumps " +
    c.haikuCliff +
    "x to " +
    usd(long.input_usd_per_1m) +
    "/" +
    usd(long.output_usd_per_1m) +
    " above 100K. Factor in the 30% tokenizer overhead before migrating.";

  const body = `
    <section class="hero">
      <div class="eyebrow warn">100K prompt cliff · Canonical rate card</div>
      <h1>Claude Haiku 5.5 Cost per 1M Tokens</h1>
      <p class="subtitle">
        Per <a href="https://platform.claude.com/docs/en/about-claude/pricing">Anthropic's official pricing schedule</a>,
        Claude Haiku 5.5 lists at
        <strong ${modelAttr("claude-haiku-5.5")}>${usd(short.input_usd_per_1m)} input / ${usd(short.output_usd_per_1m)} output per MTok</strong>
        on short prompts, and it is the current Claude model with a <strong>100K token pricing cliff</strong>
        billed as <span ${modelAttr("claude-haiku-5.5-long")}>claude-haiku-5.5-long</span>.
      </p>
    </section>
    <section class="card">
      <h2>Short vs. long context pricing cliff</h2>
      ${table(
        ["Prompt context length", "Input / MTok", "Output / MTok", "Batch input / output", "Cache hit"],
        [
          [
            "≤ 100K tokens",
            usd(short.input_usd_per_1m),
            usd(short.output_usd_per_1m),
            usd(short.input_usd_per_1m * c.anthropicBatch) + " / " + usd(short.output_usd_per_1m * c.anthropicBatch),
            usd(cacheHitRate(short)) + " / MTok",
          ],
          [
            "&gt; 100K tokens",
            usd(long.input_usd_per_1m) + " (" + c.haikuCliff + "x)",
            usd(long.output_usd_per_1m) + " (" + c.haikuCliff + "x)",
            usd(long.input_usd_per_1m * c.anthropicBatch) + " / " + usd(long.output_usd_per_1m * c.anthropicBatch),
            usd(cacheHitRate(long)) + " / MTok",
          ],
        ]
      )}
    </section>
    <section class="card">
      <h2>Watch the two hidden multipliers: 100K cliff + 30% tokenizer overhead</h2>
      <p>
        Because Claude 4.7+ models generate ~30% more tokens per string than legacy tokenizers, a prompt that
        measures <strong>78,000 tokens</strong> in OpenAI or Gemini tokenizers expands to
        ~${Math.round(expanded).toLocaleString("en-US")} Claude tokens—crossing the 100K boundary and triggering
        the ${c.haikuCliff}x rate jump across the entire request.
      </p>
      <ul class="seo-list">
        <li><strong>100M baseline input + 50M baseline output (all requests ≤100K Claude tokens):</strong> 130M × ${usd(short.input_usd_per_1m)} + 65M × ${usd(short.output_usd_per_1m)} = <strong>${usd(shortTotal)} total</strong>.</li>
        <li><strong>Same volume if prompts cross 100K Claude tokens:</strong> 130M × ${usd(long.input_usd_per_1m)} + 65M × ${usd(long.output_usd_per_1m)} = <strong>${usd(longTotal)} total</strong> (+${pct(jump, 0)} jump).</li>
      </ul>
    </section>
    ${relatedLinks([
      { href: "/compare/gemini-3-8-flash-vs-claude-haiku-5-5-cost", label: "Gemini 3.8 Flash vs Claude Haiku 5.5" },
      { href: "/pricing/claude-fable-5-2-cost-per-1m-tokens", label: "Claude Fable 5.2 cost per 1M tokens" },
      { href: "/pricing/claude-opus-5-6-cost-per-1m-tokens", label: "Claude Opus 5.6 cost per 1M tokens" },
    ])}
    ${conversionBlock({
      calculatorHref: calcHref({ model: "claude-haiku-5.5" }),
      calculatorLabel: "Test Haiku 5.5 prompt cost",
    })}
  `;

  return {
    title,
    description,
    body,
    computed: { shortTotal, longTotal },
    faqs: [
      {
        q: "What is the Claude Haiku 5.5 100K pricing cliff?",
        a: "Prompts at or below 100K tokens bill at " + usd(short.input_usd_per_1m) + "/" + usd(short.output_usd_per_1m) + ". Prompts above 100K bill at " + usd(long.input_usd_per_1m) + "/" + usd(long.output_usd_per_1m) + " per MTok.",
      },
    ],
    offerPrice: short.input_usd_per_1m,
    offerUnit: "USD per 1M input tokens for prompts ≤100K",
  };
}

function page5(c) {
  const m = c.astra;
  const long = c.astraLong;
  const cache = c.openaiCache;
  const cachedShort = m.input_usd_per_1m * cache;
  const cachedLong = long.input * cache;
  const shortTotal = tokenSpend(100, 20, m.input_usd_per_1m, m.output_usd_per_1m);
  const longTotal = tokenSpend(100, 20, long.input, long.output);
  const longJump = ((longTotal - shortTotal) / shortTotal) * 100;
  const cachedTotal = 10 * m.input_usd_per_1m + 90 * cachedShort + 20 * m.output_usd_per_1m;
  const thresholdK = Math.round(c.openaiShort / 1000);
  const title = "GPT-6.3 Astra Pricing: Cost per 1M Tokens & >272K Context Rules";
  const description =
    "GPT-6.3 Astra costs " +
    usd(m.input_usd_per_1m).replace(".00", "") +
    "/" +
    usd(m.output_usd_per_1m).replace(".00", "") +
    " per 1M tokens up to " +
    thresholdK +
    "K context, jumping " +
    long.inputMultiplier +
    "x input / " +
    long.outputMultiplier +
    "x output above " +
    thresholdK +
    "K, with " +
    pct((1 - cache) * 100, 0) +
    " cached input discounts. Exact math inside.";

  const body = `
    <section class="hero">
      <div class="eyebrow">OpenAI · Canonical rate card</div>
      <h1>GPT-6.3 Astra Cost per 1M Tokens</h1>
      <p class="subtitle">
        Per <a href="https://developers.openai.com/api/docs/pricing">OpenAI's official API pricing documentation</a>,
        <strong ${modelAttr("gpt-6.3-astra")}>GPT-6.3 Astra</strong> is priced at
        ${usd(m.input_usd_per_1m)} per 1M input tokens and ${usd(m.output_usd_per_1m)} per 1M output tokens
        for standard short-context requests up to <strong>${thresholdK}K tokens</strong>.
      </p>
    </section>
    <section class="card">
      <h2>Short context (≤${thresholdK}K) vs. long context (&gt;${thresholdK}K)</h2>
      ${table(
        ["Pricing mode", "Input multiplier", "Input / 1M", "Output multiplier", "Output / 1M"],
        [
          ["Standard (≤" + thresholdK + "K context)", "1.0x", usd(m.input_usd_per_1m), "1.0x", usd(m.output_usd_per_1m)],
          ["Long context (&gt;" + thresholdK + "K tokens)", long.inputMultiplier.toFixed(1) + "x", usd(long.input), long.outputMultiplier.toFixed(1) + "x", usd(long.output)],
          ["Cached input (≤" + thresholdK + "K)", cache.toFixed(2) + "x (" + pct((1 - cache) * 100, 0) + " off)", usd(cachedShort), "—", "—"],
          ["Cached input (&gt;" + thresholdK + "K)", cache.toFixed(2) + "x of long rate", usd(cachedLong), "—", "—"],
          ["Batch API (≤" + thresholdK + "K)", c.openaiBatch + "x (" + pct((1 - c.openaiBatch) * 100, 0) + " off)", usd(m.input_usd_per_1m * c.openaiBatch), c.openaiBatch + "x", usd(m.output_usd_per_1m * c.openaiBatch)],
        ]
      )}
      <p class="muted seo-note">OpenAI Fast mode is not stored as a modifier in the canonical pricing.json snapshot, so this page does not publish a Fast-mode rate.</p>
    </section>
    <section class="card">
      <h2>100M token cost scenarios</h2>
      <ul class="seo-list">
        <li><strong>100M input + 20M output (≤${thresholdK}K context, uncached):</strong> ${usd(100 * m.input_usd_per_1m)} input + ${usd(20 * m.output_usd_per_1m)} output = <strong>${usd(shortTotal)}</strong>.</li>
        <li><strong>100M input + 20M output (&gt;${thresholdK}K context, uncached):</strong> ${usd(100 * long.input)} input + ${usd(20 * long.output)} output = <strong>${usd(longTotal)}</strong> (+${pct(longJump, 0)} total spend).</li>
        <li><strong>100M input (90% cached, ≤${thresholdK}K) + 20M output:</strong> 10M uncached (${usd(10 * m.input_usd_per_1m)}) + 90M cached at ${usd(cachedShort)} (${usd(90 * cachedShort)}) + ${usd(20 * m.output_usd_per_1m)} output = <strong>${usd(cachedTotal)} total</strong>.</li>
      </ul>
    </section>
    ${relatedLinks([
      { href: "/compare/claude-opus-5-6-vs-gpt-6-3-astra-cost", label: "Claude Opus 5.6 vs GPT-6.3 Astra" },
      { href: "/compare/claude-sonnet-5-6-vs-gpt-6-2-sol-cost", label: "Claude Sonnet 5.6 vs GPT-6.2 Sol" },
      { href: "/pricing/grok-4-7-api-cost-per-1m-tokens", label: "Grok 4.7 API cost per 1M tokens" },
    ])}
    ${conversionBlock({
      calculatorHref: calcHref({ model: "gpt-6.3-astra" }),
      calculatorLabel: "Simulate Astra context cost",
    })}
  `;

  return {
    title,
    description:
      "GPT-6.3 Astra costs " +
      usd(m.input_usd_per_1m) +
      "/" +
      usd(m.output_usd_per_1m) +
      " per 1M tokens up to " +
      thresholdK +
      "K context, jumping " +
      long.inputMultiplier +
      "x input / " +
      long.outputMultiplier +
      "x output above " +
      thresholdK +
      "K, with " +
      pct((1 - cache) * 100, 0) +
      " cached input discounts. Exact math inside.",
    body,
    computed: { shortTotal, longTotal, cachedTotal },
    faqs: [
      {
        q: "How much does GPT-6.3 Astra cost per 1M tokens?",
        a: "GPT-6.3 Astra lists at " + usd(m.input_usd_per_1m) + " input and " + usd(m.output_usd_per_1m) + " output per 1M tokens up to " + thresholdK + "K context.",
      },
    ],
    offerPrice: m.input_usd_per_1m,
    offerUnit: "USD per 1M input tokens",
  };
}

function page6(c) {
  const m = c.grok;
  const ctxK = Math.round(m.context_tokens / 1000);
  const grokTotal = tokenSpend(100, 50, m.input_usd_per_1m, m.output_usd_per_1m);
  const solTotal = tokenSpend(100, 50, c.sol.input_usd_per_1m, c.sol.output_usd_per_1m);
  const sonnetAdj = tokenSpend(130, 65, c.sonnet.input_usd_per_1m, c.sonnet.output_usd_per_1m);
  const outSave = cheaperPct(c.sol.output_usd_per_1m, m.output_usd_per_1m);
  const voice10k = c.voice.usd * 10000;
  const title = "Grok 4.7 API Pricing: Cost per 1M Tokens, Voice & Media Rates";
  const description =
    "Grok 4.7 API costs " +
    usd(m.input_usd_per_1m) +
    " input and " +
    usd(m.output_usd_per_1m) +
    " output per 1M tokens across " +
    ctxK +
    "K context, plus Voice STS at " +
    usd(c.voice.usd) +
    "/min. Full API rate breakdown and 100M token math.";

  const body = `
    <section class="hero">
      <div class="eyebrow">xAI · Canonical rate card</div>
      <h1>Grok 4.7 API Cost per 1M Tokens</h1>
      <p class="subtitle">
        Per <a href="https://docs.x.ai/docs/models">xAI's official model pricing documentation</a>,
        <strong ${modelAttr("grok-4.7")}>Grok 4.7</strong> is priced at a flat
        <strong>${usd(m.input_usd_per_1m)} per 1M input tokens</strong> and
        <strong>${usd(m.output_usd_per_1m)} per 1M output tokens</strong>
        across its entire <strong>${ctxK}K context window</strong>.
      </p>
    </section>
    <section class="card">
      <h2>Grok 4.7 API rate card</h2>
      ${table(
        ["Modality / endpoint", "Unit", "Official rate", "100M token / 10K unit equivalent"],
        [
          ["Text input (up to " + ctxK + "K ctx)", "1M tokens", usd(m.input_usd_per_1m), usd(100 * m.input_usd_per_1m) + " per 100M tokens"],
          ["Text output", "1M tokens", usd(m.output_usd_per_1m), usd(100 * m.output_usd_per_1m) + " per 100M tokens"],
          ["Voice speech-to-speech (STS)", "Per " + c.voice.unit, usd(c.voice.usd) + " / " + c.voice.unit, usd(voice10k) + " per 10,000 minutes"],
        ]
      )}
      <p class="muted seo-note">Image 2.0 and Video 1.5 unit prices are not stored in the canonical pricing.json snapshot, so those editorial media rates are omitted.</p>
    </section>
    <section class="card">
      <h2>Output-heavy cost advantage</h2>
      <p>
        While Grok 4.7 matches
        <span ${modelAttr("claude-sonnet-5.6")}>Claude Sonnet 5.6</span> and
        <span ${modelAttr("gpt-6.2-sol")}>GPT-6.2 Sol</span>
        on input (${usd(m.input_usd_per_1m)}/1M), its ${usd(m.output_usd_per_1m)}/1M output rate is
        ${pct(outSave, 0)} cheaper than both (${usd(c.sol.output_usd_per_1m)}/1M) and requires no long-context surcharge up to ${ctxK}K tokens:
      </p>
      <ul class="seo-list">
        <li><strong>100M input + 50M output (Grok 4.7):</strong> ${usd(100 * m.input_usd_per_1m)} + ${usd(50 * m.output_usd_per_1m)} = <strong>${usd(grokTotal)}</strong> (vs. ${usd(solTotal)} nominal on GPT-6.2 Sol or ${usd(sonnetAdj)} tokenizer-adjusted on Claude Sonnet 5.6).</li>
      </ul>
    </section>
    ${relatedLinks([
      { href: "/compare/claude-sonnet-5-6-vs-gpt-6-2-sol-cost", label: "Claude Sonnet 5.6 vs GPT-6.2 Sol" },
      { href: "/pricing/gpt-6-3-astra-cost-per-1m-tokens", label: "GPT-6.3 Astra cost per 1M tokens" },
      { href: "/pricing/", label: "All pricing guides" },
    ])}
    ${conversionBlock({
      calculatorHref: calcHref({ model: "grok-4.7" }),
      calculatorLabel: "Compare Grok 4.7 in the calculator",
    })}
  `;

  return {
    title,
    description,
    body,
    computed: { grokTotal, voice10k },
    faqs: [
      {
        q: "How much does the Grok 4.7 API cost per 1M tokens?",
        a: "Grok 4.7 lists at " + usd(m.input_usd_per_1m) + " input and " + usd(m.output_usd_per_1m) + " output per 1M tokens across " + ctxK + "K context.",
      },
    ],
    offerPrice: m.input_usd_per_1m,
    offerUnit: "USD per 1M input tokens",
  };
}

function page7(c) {
  const opus = c.opus;
  const astra = c.astra;
  const long = c.astraLong;
  const listSave = cheaperPct(astra.input_usd_per_1m, opus.input_usd_per_1m);
  const opusStd = tokenSpend(130, 26, opus.input_usd_per_1m, opus.output_usd_per_1m);
  const astraStd = tokenSpend(100, 20, astra.input_usd_per_1m, astra.output_usd_per_1m);
  const astraLong = tokenSpend(100, 20, long.input, long.output);
  const stdSave = astraStd - opusStd;
  const longSave = astraLong - opusStd;
  const stdSavePct = savingsPct(astraStd, opusStd);
  const longSavePct = savingsPct(astraLong, opusStd);
  const cacheHit = cacheHitRate(opus);
  const astraCache = astra.input_usd_per_1m * c.openaiCache;
  const thresholdK = Math.round(c.openaiShort / 1000);
  const title = "Claude Opus 5.6 vs GPT-6.3 Astra Pricing: Full Cost Comparison";
  const description =
    "Compare Claude Opus 5.6 (" +
    usd(opus.input_usd_per_1m).replace(".00", "") +
    "/" +
    usd(opus.output_usd_per_1m).replace(".00", "") +
    ") vs GPT-6.3 Astra (" +
    usd(astra.input_usd_per_1m).replace(".00", "") +
    "/" +
    usd(astra.output_usd_per_1m).replace(".00", "") +
    ") per 1M tokens, including >" +
    thresholdK +
    "K context multipliers, cache read rates, and Claude's 30% tokenizer overhead.";

  const body = `
    <section class="hero">
      <div class="eyebrow">Head-to-head · Canonical rate card</div>
      <h1>Claude Opus 5.6 vs. GPT-6.3 Astra: Cost per 1M Tokens</h1>
      <p class="subtitle">
        On published list prices
        (<a href="https://platform.claude.com/docs/en/about-claude/pricing">Anthropic pricing</a> vs.
        <a href="https://developers.openai.com/api/docs/pricing">OpenAI pricing</a>),
        <strong ${modelAttr("claude-opus-5.6")}>Claude Opus 5.6 (${ratePair(opus)})</strong> is
        <strong>${pct(listSave, 0)} cheaper</strong> than
        <strong ${modelAttr("gpt-6.3-astra")}>GPT-6.3 Astra (${ratePair(astra)})</strong>.
        Even after accounting for Claude's ~30% tokenizer expansion, Opus 5.6 remains
        ${pct(stdSavePct)} cheaper on standard workloads and up to
        <strong>${pct(longSavePct)} cheaper</strong> above ${thresholdK}K context.
      </p>
    </section>
    <section class="card">
      <h2>Head-to-head specification and rate matrix</h2>
      ${table(
        ["Metric", "Claude Opus 5.6", "GPT-6.3 Astra", "Cost winner"],
        [
          ["Standard input / 1M", usd(opus.input_usd_per_1m), usd(astra.input_usd_per_1m), "Opus 5.6 (-" + pct(listSave, 0) + ")"],
          ["Standard output / 1M", usd(opus.output_usd_per_1m), usd(astra.output_usd_per_1m), "Opus 5.6 (-" + pct(cheaperPct(astra.output_usd_per_1m, opus.output_usd_per_1m), 0) + ")"],
          ["Max context window", Math.round(c.anthropicCtx / 1e6) + "M tokens", "&gt;" + thresholdK + "K triggers surcharge", "Opus 5.6"],
          ["Long-context rate (&gt;" + thresholdK + "K)", ratePair(opus) + " (no jump)", usd(long.input) + " / " + usd(long.output) + " (" + long.inputMultiplier + "x in / " + long.outputMultiplier + "x out)", "Opus 5.6 (-" + pct(cheaperPct(long.input, opus.input_usd_per_1m), 0) + " in / -" + pct(cheaperPct(long.output, opus.output_usd_per_1m), 0) + " out)"],
          ["Cache read rate", usd(cacheHit) + " / MTok (" + (cacheHit / opus.input_usd_per_1m).toFixed(2) + "x)", usd(astraCache) + " / MTok (" + c.openaiCache.toFixed(2) + "x, ≤" + thresholdK + "K)", "Opus 5.6 (-" + pct(cheaperPct(astraCache, cacheHit), 0) + " nominal)"],
          ["Batch discount", pct((1 - c.anthropicBatch) * 100, 0) + " (" + usd(opus.input_usd_per_1m * c.anthropicBatch) + " / " + usd(opus.output_usd_per_1m * c.anthropicBatch) + ")", pct((1 - c.openaiBatch) * 100, 0) + " (" + usd(astra.input_usd_per_1m * c.openaiBatch) + " / " + usd(astra.output_usd_per_1m * c.openaiBatch) + ")", "Opus 5.6 (-" + pct(listSave, 0) + ")"],
          ["Tokenizer adjustment", "~30% more tokens (4.7+)", "Baseline (1.0x)", "GPT-6.3 Astra"],
        ]
      )}
    </section>
    <section class="card">
      <h2>Real-world workload math (100M baseline input + 20M baseline output)</h2>
      <ul class="seo-list">
        <li><strong>Standard context (≤${thresholdK}K, uncached):</strong> Opus 5.6 costs <strong>${usd(opusStd)}</strong> (130M in × ${usd(opus.input_usd_per_1m)} + 26M out × ${usd(opus.output_usd_per_1m)}) vs. GPT-6.3 Astra at <strong>${usd(astraStd)}</strong> (100M in × ${usd(astra.input_usd_per_1m)} + 20M out × ${usd(astra.output_usd_per_1m)}). <strong>Opus 5.6 saves ${usd(stdSave)} (${pct(stdSavePct)}).</strong></li>
        <li><strong>Long context (350K prompt size, uncached):</strong> Opus 5.6 stays at <strong>${usd(opusStd)}</strong>, while GPT-6.3 Astra jumps to <strong>${usd(astraLong)}</strong> (${usd(long.input)} in / ${usd(long.output)} out). <strong>Opus 5.6 saves ${usd(longSave)} (${pct(longSavePct)}).</strong></li>
      </ul>
    </section>
    ${relatedLinks([
      { href: "/pricing/claude-opus-5-6-cost-per-1m-tokens", label: "Claude Opus 5.6 cost per 1M tokens" },
      { href: "/pricing/gpt-6-3-astra-cost-per-1m-tokens", label: "GPT-6.3 Astra cost per 1M tokens" },
      { href: "/compare/claude-sonnet-5-6-vs-gpt-6-2-sol-cost", label: "Claude Sonnet 5.6 vs GPT-6.2 Sol" },
    ])}
    ${conversionBlock({
      calculatorHref: calcHref({ compare: "claude-opus-5.6,gpt-6.3-astra" }),
      calculatorLabel: "Compare both models in the calculator",
    })}
  `;

  return {
    title,
    description:
      "Compare Claude Opus 5.6 (" +
      usd(opus.input_usd_per_1m) +
      "/" +
      usd(opus.output_usd_per_1m) +
      ") vs GPT-6.3 Astra (" +
      usd(astra.input_usd_per_1m) +
      "/" +
      usd(astra.output_usd_per_1m) +
      ") per 1M tokens, including >" +
      thresholdK +
      "K context multipliers, cache read rates, and Claude's 30% tokenizer overhead.",
    body,
    computed: { opusStd, astraStd, stdSavePct },
    faqs: [
      {
        q: "Is Claude Opus 5.6 cheaper than GPT-6.3 Astra?",
        a: "On list rates Opus 5.6 is " + pct(listSave, 0) + " cheaper. After a 30% tokenizer adjustment it still saves " + pct(stdSavePct) + " on a 100M/20M standard-context workload.",
      },
    ],
    offerPrice: opus.input_usd_per_1m,
    offerUnit: "USD per 1M Opus 5.6 input tokens",
  };
}

function page8(c) {
  const sonnet = c.sonnet;
  const sol = c.sol;
  const long = c.solLong;
  const thresholdK = Math.round(c.openaiShort / 1000);
  const solShort = tokenSpend(100, 25, sol.input_usd_per_1m, sol.output_usd_per_1m);
  const sonnetAdj = tokenSpend(130, 32.5, sonnet.input_usd_per_1m, sonnet.output_usd_per_1m);
  const solLong = tokenSpend(100, 25, long.input, long.output);
  const shortSave = sonnetAdj - solShort;
  const longSave = solLong - sonnetAdj;
  const shortSavePct = savingsPct(sonnetAdj, solShort);
  const longSavePct = savingsPct(solLong, sonnetAdj);
  const title = "Claude Sonnet 5.6 vs GPT-6.2 Sol Pricing: Real Cost Math";
  const description =
    "Claude Sonnet 5.6 and GPT-6.2 Sol both list at " +
    usd(sonnet.input_usd_per_1m).replace(".00", "") +
    "/" +
    usd(sonnet.output_usd_per_1m).replace(".00", "") +
    " per 1M tokens, but tokenizer overhead vs >" +
    thresholdK +
    "K surcharges flip the winner by workload.";

  const promoNote =
    c.ultrafast.effective_through && c.catalog.build_date <= c.ultrafast.effective_through
      ? "Ultrafast promo ends " + c.ultrafast.effective_through
      : "Ultrafast promo has ended";

  const body = `
    <section class="hero">
      <div class="eyebrow">Head-to-head · Canonical rate card</div>
      <h1>Claude Sonnet 5.6 vs. GPT-6.2 Sol: Cost per 1M Tokens</h1>
      <p class="subtitle">
        <strong ${modelAttr("claude-sonnet-5.6")}>Claude Sonnet 5.6</strong>
        (<a href="https://platform.claude.com/docs/en/about-claude/pricing">Anthropic pricing</a>) and
        <strong ${modelAttr("gpt-6.2-sol")}>GPT-6.2 Sol</strong>
        (<a href="https://developers.openai.com/api/docs/pricing">OpenAI pricing</a>) share an identical
        <strong>${ratePair(sonnet)} per 1M tokens</strong> headline rate.
        In production, however, <strong>GPT-6.2 Sol is cheaper below ${thresholdK}K tokens</strong>, while
        <strong>Claude Sonnet 5.6 wins above ${thresholdK}K tokens</strong>.
      </p>
    </section>
    <section class="card">
      <h2>Side-by-side pricing breakdown</h2>
      ${table(
        ["Feature", "Claude Sonnet 5.6", "GPT-6.2 Sol"],
        [
          ["Base input / output (per 1M)", ratePair(sonnet), ratePair(sol)],
          ["Standard context ceiling", Math.round(c.anthropicCtx / 1e6) + "M tokens (flat rate)", thresholdK + "K tokens"],
          ["&gt;" + thresholdK + "K long-context rate", ratePair(sonnet) + " (1.0x)", usd(long.input) + " / " + usd(long.output) + " (" + long.inputMultiplier + "x in / " + long.outputMultiplier + "x out)"],
          ["Cache read rate", usd(cacheHitRate(sonnet)) + " / MTok (" + (cacheHitRate(sonnet) / sonnet.input_usd_per_1m).toFixed(2) + "x)", usd(sol.input_usd_per_1m * c.openaiCache) + " / MTok (" + c.openaiCache.toFixed(2) + "x, ≤" + thresholdK + "K)"],
          ["Batch API rate", usd(sonnet.input_usd_per_1m * c.anthropicBatch) + " / " + usd(sonnet.output_usd_per_1m * c.anthropicBatch) + " (" + pct((1 - c.anthropicBatch) * 100, 0) + " off)", usd(sol.input_usd_per_1m * c.openaiBatch) + " / " + usd(sol.output_usd_per_1m * c.openaiBatch) + " (" + pct((1 - c.openaiBatch) * 100, 0) + " off)"],
          ["Special modifiers", "~30% tokenizer overhead (4.7+)", promoNote],
        ]
      )}
    </section>
    <section class="card">
      <h2>Workload break-even math (100M baseline input + 25M baseline output)</h2>
      <ul class="seo-list">
        <li><strong>Prompts ≤${thresholdK}K tokens:</strong> GPT-6.2 Sol costs <strong>${usd(solShort)}</strong> (${usd(100 * sol.input_usd_per_1m)} in + ${usd(25 * sol.output_usd_per_1m)} out). Claude Sonnet 5.6 processes ~130M input and ~32.5M output tokens due to the Claude 4.7+ tokenizer, costing <strong>${usd(sonnetAdj)}</strong> (${usd(130 * sonnet.input_usd_per_1m)} in + ${usd(32.5 * sonnet.output_usd_per_1m)} out). <strong>GPT-6.2 Sol saves ${usd(shortSave)} (${pct(shortSavePct)}).</strong></li>
        <li><strong>Prompts &gt;${thresholdK}K tokens:</strong> GPT-6.2 Sol triggers its ${long.inputMultiplier}x input / ${long.outputMultiplier}x output multiplier, jumping to <strong>${usd(solLong)}</strong> (${usd(100 * long.input)} in + ${usd(25 * long.output)} out), while Claude Sonnet 5.6 remains <strong>${usd(sonnetAdj)}</strong>. <strong>Claude Sonnet 5.6 saves ${usd(longSave)} (${pct(longSavePct)}).</strong></li>
      </ul>
    </section>
    ${relatedLinks([
      { href: "/pricing/claude-opus-5-6-cost-per-1m-tokens", label: "Claude Opus 5.6 cost per 1M tokens" },
      { href: "/pricing/gpt-6-3-astra-cost-per-1m-tokens", label: "GPT-6.3 Astra cost per 1M tokens" },
      { href: "/compare/claude-opus-5-6-vs-gpt-6-3-astra-cost", label: "Claude Opus 5.6 vs GPT-6.3 Astra" },
    ])}
    ${conversionBlock({
      calculatorHref: calcHref({ compare: "claude-sonnet-5.6,gpt-6.2-sol" }),
      calculatorLabel: "Test your context mix in the calculator",
    })}
  `;

  return {
    title,
    description:
      "Claude Sonnet 5.6 and GPT-6.2 Sol both list at " +
      usd(sonnet.input_usd_per_1m) +
      "/" +
      usd(sonnet.output_usd_per_1m) +
      " per 1M tokens, but tokenizer overhead vs >" +
      thresholdK +
      "K surcharges flip the winner by workload.",
    body,
    computed: { solShort, sonnetAdj, solLong },
    faqs: [
      {
        q: "Is Claude Sonnet 5.6 or GPT-6.2 Sol cheaper?",
        a: "Below " + thresholdK + "K tokens GPT-6.2 Sol is cheaper after Claude tokenizer overhead. Above " + thresholdK + "K, Sonnet 5.6 wins because Sol's long-context rates apply.",
      },
    ],
    offerPrice: sonnet.input_usd_per_1m,
    offerUnit: "USD per 1M input tokens",
  };
}

function page9(c) {
  const flash = c.flash;
  const haiku = c.haiku;
  const long = c.haikuLong;
  const flash100 = tokenSpend(100, 100, flash.input_usd_per_1m, flash.output_usd_per_1m);
  const haikuTok = tokenSpend(130, 130, haiku.input_usd_per_1m, haiku.output_usd_per_1m);
  const longTok = tokenSpend(130, 130, long.input_usd_per_1m, long.output_usd_per_1m);
  const haikuSave = flash100 - haikuTok;
  const longSave = flash100 - longTok;
  const haikuSavePct = savingsPct(flash100, haikuTok);
  const longSavePct = savingsPct(flash100, longTok);
  const listShort = cheaperPct(flash.input_usd_per_1m, haiku.input_usd_per_1m);
  const listLong = cheaperPct(flash.input_usd_per_1m, long.input_usd_per_1m);
  const title = "Gemini 3.8 Flash vs Claude Haiku 5.5 Pricing (2027 Rates)";
  const description =
    "After Gemini 3.8 Flash doubles to " +
    usd(flash.input_usd_per_1m) +
    "/" +
    usd(flash.output_usd_per_1m) +
    " on Jan 1, 2027, Claude Haiku 5.5 (" +
    usd(haiku.input_usd_per_1m) +
    "/" +
    usd(haiku.output_usd_per_1m) +
    " ≤100K) is up to " +
    pct(haikuSavePct) +
    " cheaper after tokenizer overhead (" +
    pct(listShort) +
    " on list rates). See exact migration math.";

  const body = `
    <section class="hero">
      <div class="eyebrow warn">2027 rates · Canonical pricing.json</div>
      <h1>Gemini 3.8 Flash vs. Claude Haiku 5.5: Cost per 1M Tokens (2027)</h1>
      <p class="subtitle">
        Following the <strong>${c.flashDelta.effective_on}</strong> price doubling of
        <strong ${modelAttr("gemini-3.8-flash")}>Gemini 3.8 Flash</strong> to
        <strong>${usd(flash.input_usd_per_1m)} input / ${usd(flash.output_usd_per_1m)} output per 1M tokens</strong>
        (<a href="https://ai.google.dev/gemini-api/docs/pricing">Google Gemini pricing</a>),
        <strong ${modelAttr("claude-haiku-5.5")}>Claude Haiku 5.5</strong>
        (<a href="https://platform.claude.com/docs/en/about-claude/pricing">Anthropic pricing</a>)
        undercuts Gemini 3.8 Flash by <strong>${(flash.input_usd_per_1m / haiku.input_usd_per_1m).toFixed(0)}x on short prompts</strong>
        and <strong>${(flash.input_usd_per_1m / long.input_usd_per_1m).toFixed(0)}x on long prompts</strong>.
      </p>
    </section>
    <section class="card">
      <h2>Rate comparison (effective January 1, 2027)</h2>
      ${table(
        ["Pricing dimension", "Gemini 3.8 Flash (2027+)", "Claude Haiku 5.5 (≤100K)", "Claude Haiku 5.5 (&gt;100K)"],
        [
          ["Input / 1M tokens", usd(flash.input_usd_per_1m), usd(haiku.input_usd_per_1m) + " (-" + pct(listShort) + ")", usd(long.input_usd_per_1m) + " (-" + pct(listLong) + ")"],
          ["Output / 1M tokens", usd(flash.output_usd_per_1m), usd(haiku.output_usd_per_1m) + " (-" + pct(cheaperPct(flash.output_usd_per_1m, haiku.output_usd_per_1m)) + ")", usd(long.output_usd_per_1m) + " (-" + pct(cheaperPct(flash.output_usd_per_1m, long.output_usd_per_1m)) + ")"],
          ["Context window", Math.round(c.googleCtx / 1e6) + "M tokens (flat)", "Up to 100K Claude tokens", "&gt;100K up to " + Math.round(c.anthropicCtx / 1e6) + "M tokens"],
          ["Tokenizer adjustment", "Baseline (1.0x)", "~30% more tokens (4.7+)", "~30% more tokens (4.7+)"],
        ]
      )}
    </section>
    <section class="card">
      <h2>100M baseline input + 100M baseline output spend</h2>
      <ul class="seo-list">
        <li><strong>Gemini 3.8 Flash (starting Jan 1, 2027):</strong> ${usd(100 * flash.input_usd_per_1m)} input + ${usd(100 * flash.output_usd_per_1m)} output = <strong>${usd(flash100)}</strong>.</li>
        <li><strong>Claude Haiku 5.5 (prompts ≤100K Claude tokens):</strong> 130M × ${usd(haiku.input_usd_per_1m)} + 130M × ${usd(haiku.output_usd_per_1m)} = <strong>${usd(haikuTok)}</strong> (<strong>saves ${usd(haikuSave)} / ${pct(haikuSavePct)}</strong>).</li>
        <li><strong ${modelAttr("claude-haiku-5.5-long")}>Claude Haiku 5.5 (prompts &gt;100K Claude tokens):</strong> 130M × ${usd(long.input_usd_per_1m)} + 130M × ${usd(long.output_usd_per_1m)} = <strong>${usd(longTok)}</strong> (<strong>saves ${usd(longSave)} / ${pct(longSavePct)}</strong>).</li>
      </ul>
    </section>
    ${relatedLinks([
      { href: "/pricing/gemini-3-8-flash-price-increase-2027", label: "Gemini 3.8 Flash price increase 2027" },
      { href: "/pricing/claude-haiku-5-5-cost-per-1m-tokens", label: "Claude Haiku 5.5 cost per 1M tokens" },
      { href: "/compare/claude-fable-5-2-vs-gemini-4-carbon-cost", label: "Claude Fable 5.2 vs Gemini 4 Carbon" },
    ])}
    ${conversionBlock({
      calculatorHref: calcHref({ model: "claude-haiku-5.5" }),
      calculatorLabel: "Model a Flash-to-Haiku migration",
    })}
  `;

  return {
    title,
    description,
    body,
    computed: { flash100, haikuTok, haikuSavePct },
    faqs: [
      {
        q: "Is Claude Haiku 5.5 cheaper than Gemini 3.8 Flash after January 1, 2027?",
        a: "Yes. After the Flash increase to " + usd(flash.input_usd_per_1m) + "/" + usd(flash.output_usd_per_1m) + ", tokenizer-adjusted Haiku 5.5 short-prompt spend is " + pct(haikuSavePct) + " lower on a 100M/100M workload.",
      },
    ],
    offerPrice: flash.input_usd_per_1m,
    offerUnit: "USD per 1M Gemini 3.8 Flash input tokens",
  };
}

function page10(c) {
  const fable = c.fable;
  const carbon = c.carbon;
  const listSave = cheaperPct(fable.input_usd_per_1m, carbon.input_usd_per_1m);
  const carbonUncached = tokenSpend(100, 20, carbon.input_usd_per_1m, carbon.output_usd_per_1m);
  const fableUncached = tokenSpend(130, 26, fable.input_usd_per_1m, fable.output_usd_per_1m);
  const uncachedSave = fableUncached - carbonUncached;
  const uncachedSavePct = savingsPct(fableUncached, carbonUncached);
  const carbonCache = carbon.input_usd_per_1m * c.googleCache;
  const fableCache = cacheHitRate(fable);
  const carbonCached = 10 * carbon.input_usd_per_1m + 90 * carbonCache + 20 * carbon.output_usd_per_1m;
  const fableCached = 13 * fable.input_usd_per_1m + 117 * fableCache + 26 * fable.output_usd_per_1m;
  const cachedSave = fableCached - carbonCached;
  const cachedSavePct = savingsPct(fableCached, carbonCached);
  const writeInForce = c.catalog.build_date >= c.cacheWrite.effective_on;
  const writeLabel = writeInForce
    ? c.cacheWrite.multiplier + "x starting " + c.cacheWrite.effective_on
    : "1.0x until " + c.cacheWrite.effective_on + ", then " + c.cacheWrite.multiplier + "x";
  const title = "Claude Fable 5.2 vs Gemini 4 Carbon Pricing: 1M Context Math";
  const description =
    "Gemini 4 Carbon (" +
    usd(carbon.input_usd_per_1m).replace(".00", "") +
    "/" +
    usd(carbon.output_usd_per_1m).replace(".00", "") +
    ") costs " +
    pct(listSave, 0) +
    " less on list rates than Claude Fable 5.2 (" +
    usd(fable.input_usd_per_1m).replace(".00", "") +
    "/" +
    usd(fable.output_usd_per_1m).replace(".00", "") +
    ") across 1M context, before cache discounts and tokenizer overhead.";

  const body = `
    <section class="hero">
      <div class="eyebrow">Head-to-head · Canonical rate card</div>
      <h1>Claude Fable 5.2 vs. Gemini 4 Carbon: Cost per 1M Tokens</h1>
      <p class="subtitle">
        Both <strong ${modelAttr("claude-fable-5.2")}>Claude Fable 5.2</strong>
        (<a href="https://platform.claude.com/docs/en/about-claude/pricing">Anthropic pricing</a>) and
        <strong ${modelAttr("gemini-4-carbon")}>Gemini 4 Carbon</strong>
        (<a href="https://ai.google.dev/gemini-api/docs/pricing">Google Gemini pricing</a>)
        offer flat <strong>1M context windows</strong> with no long-context surcharge, but
        <strong>Gemini 4 Carbon (${ratePair(carbon)})</strong> cuts Fable 5.2's list price
        (<strong>${ratePair(fable)}</strong>) in half.
      </p>
    </section>
    <section class="card">
      <h2>Flagship specification and rate comparison</h2>
      ${table(
        ["Pricing parameter", "Claude Fable 5.2", "Gemini 4 Carbon"],
        [
          ["Standard input / 1M", usd(fable.input_usd_per_1m), usd(carbon.input_usd_per_1m) + " (-" + pct(listSave, 0) + ")"],
          ["Standard output / 1M", usd(fable.output_usd_per_1m), usd(carbon.output_usd_per_1m) + " (-" + pct(cheaperPct(fable.output_usd_per_1m, carbon.output_usd_per_1m), 0) + ")"],
          ["Max context window", Math.round(c.anthropicCtx / 1e6) + "M tokens (flat)", Math.round(c.googleCtx / 1e6) + "M tokens (flat)"],
          ["Batch / Flex discount", pct((1 - c.anthropicBatch) * 100, 0) + " (" + usd(fable.input_usd_per_1m * c.anthropicBatch) + " / " + usd(fable.output_usd_per_1m * c.anthropicBatch) + ")", pct((1 - c.googleBatch) * 100, 0) + " (" + usd(carbon.input_usd_per_1m * c.googleBatch) + " / " + usd(carbon.output_usd_per_1m * c.googleBatch) + ")"],
          ["Cache read rate", usd(fableCache) + " / MTok (" + (fableCache / fable.input_usd_per_1m).toFixed(3) + "x)", usd(carbonCache) + " / MTok (" + c.googleCache.toFixed(2) + "x, " + pct((1 - c.googleCache) * 100, 0) + " off)"],
          ["Cache write cost", (fable.cache_write_5m_usd_per_1m / fable.input_usd_per_1m).toFixed(2) + "x (5m) / " + (fable.cache_write_1h_usd_per_1m / fable.input_usd_per_1m).toFixed(1) + "x (1h)", writeLabel],
          ["Priority / Fast mode", (fable.fast_input_usd_per_1m / fable.input_usd_per_1m).toFixed(1) + "x Fast mode (" + usd(fable.fast_input_usd_per_1m) + " / " + usd(fable.fast_output_usd_per_1m) + ")", c.googlePriority + "x Priority (" + usd(carbon.input_usd_per_1m * c.googlePriority) + " / " + usd(carbon.output_usd_per_1m * c.googlePriority) + ")"],
          ["Tokenizer adjustment", "~30% more tokens (4.7+)", "Baseline (1.0x)"],
        ]
      )}
    </section>
    <section class="card">
      <h2>100M baseline input + 20M baseline output comparison</h2>
      <ul class="seo-list">
        <li><strong>Uncached production run:</strong> Gemini 4 Carbon costs <strong>${usd(carbonUncached)}</strong> (${usd(100 * carbon.input_usd_per_1m)} in + ${usd(20 * carbon.output_usd_per_1m)} out) vs. Claude Fable 5.2 at <strong>${usd(fableUncached)}</strong> (130M in × ${usd(fable.input_usd_per_1m)} + 26M out × ${usd(fable.output_usd_per_1m)}). <strong>Gemini 4 Carbon saves ${usd(uncachedSave)} (${pct(uncachedSavePct)}).</strong></li>
        <li><strong>90% cached input run:</strong> Gemini 4 Carbon costs ${usd(10 * carbon.input_usd_per_1m)} uncached + ${usd(90 * carbonCache)} cached + ${usd(20 * carbon.output_usd_per_1m)} output = <strong>${usd(carbonCached)}</strong>. Claude Fable 5.2 costs ${usd(13 * fable.input_usd_per_1m)} uncached + ${usd(117 * fableCache)} cached + ${usd(26 * fable.output_usd_per_1m)} tokenizer-adjusted output = <strong>${usd(fableCached)}</strong>. <strong>Gemini 4 Carbon saves ${usd(cachedSave)} (${pct(cachedSavePct)}).</strong></li>
      </ul>
    </section>
    ${relatedLinks([
      { href: "/pricing/claude-fable-5-2-cost-per-1m-tokens", label: "Claude Fable 5.2 cost per 1M tokens" },
      { href: "/compare/gemini-3-8-flash-vs-claude-haiku-5-5-cost", label: "Gemini 3.8 Flash vs Claude Haiku 5.5" },
      { href: "/pricing/gemini-3-8-flash-price-increase-2027", label: "Gemini 3.8 Flash price increase 2027" },
    ])}
    ${conversionBlock({
      calculatorHref: calcHref({ compare: "claude-fable-5.2,gemini-carbon" }),
      calculatorLabel: "Compare cache-hit spend in the calculator",
    })}
  `;

  return {
    title,
    description:
      "Gemini 4 Carbon (" +
      usd(carbon.input_usd_per_1m) +
      "/" +
      usd(carbon.output_usd_per_1m) +
      ") costs " +
      pct(listSave, 0) +
      " less on list rates than Claude Fable 5.2 (" +
      usd(fable.input_usd_per_1m) +
      "/" +
      usd(fable.output_usd_per_1m) +
      ") across 1M context, before cache discounts and tokenizer overhead.",
    body,
    computed: { carbonUncached, fableUncached, uncachedSavePct },
    faqs: [
      {
        q: "Is Gemini 4 Carbon cheaper than Claude Fable 5.2?",
        a: "On list rates Carbon is " + pct(listSave, 0) + " cheaper. After Claude tokenizer overhead, Carbon still saves " + pct(uncachedSavePct) + " on an uncached 100M/20M workload.",
      },
    ],
    offerPrice: carbon.input_usd_per_1m,
    offerUnit: "USD per 1M Gemini 4 Carbon input tokens",
  };
}

const BUILDERS = [page1, page2, page3, page4, page5, page6, page7, page8, page9, page10];

export function buildPages(catalog) {
  const c = ctx(catalog);
  return PAGE_DEFS.map((def, i) => {
    const built = BUILDERS[i](c);
    return {
      ...def,
      ...built,
      jsonLdBlocks: [
        articleJsonLd({
          title: built.title,
          description: built.description,
          canonicalPath: def.slug,
          dateModified: catalog.build_date,
        }),
        offerJsonLd({
          name: built.title,
          description: built.description,
          canonicalPath: def.slug,
          price: built.offerPrice,
          unitText: built.offerUnit,
        }),
        faqJsonLd(def.slug, built.faqs),
      ],
    };
  });
}

export function buildIndexPage(catalog, pages) {
  const title = "AI Model Pricing Guides · Passband Labs";
  const description =
    "Canonical cost-per-1M-token guides for Gemini 3.8 Flash, Claude Fable 5.2, Opus 5.6, Haiku 5.5, GPT-6.3 Astra, Grok 4.7, and head-to-head comparisons. Every figure is computed from Passband Labs pricing.json.";

  const list = pages
    .map(
      (page) => `<a class="tool-nav-card" href="${page.slug}">
          <div>
            <h3>${page.query}</h3>
            <p>${page.description}</p>
          </div>
          <span class="tool-nav-cta">Open guide →</span>
        </a>`
    )
    .join("\n        ");

  const body = `
    <section class="hero">
      <div class="eyebrow">Programmatic pricing guides · Build date ${catalog.build_date}</div>
      <h1>AI model pricing guides</h1>
      <p class="subtitle">
        High-intent cost pages built from the canonical
        <a href="https://github.com/PassbandLabs/ai-pricing-and-limits">Passband Labs pricing tracker</a>.
        Use them to pick a model, then confirm the bill in the calculator.
      </p>
    </section>
    <section class="cta-strip" style="margin-bottom:20px;">
      <div>
        <h3 style="margin:0 0 6px;">Team AI Spend Audit · $79</h3>
        <p class="muted" style="margin:0; max-width:640px;">Catch silent API spikes, context cliffs, and promo expirations before they hit the invoice.</p>
      </div>
      <div class="btn-row">
        <a class="btn btn-accent" data-passband-cta="team_audit" href="${AUDIT_URL}">Get the $79 audit pack</a>
        <a class="btn btn-primary" href="/">Open the calculator</a>
      </div>
    </section>
    <section class="card">
      <h2>All 10 pricing and comparison pages</h2>
      <div class="seo-index-grid">
        ${list}
      </div>
    </section>
  `;

  return {
    slug: "/pricing/",
    file: "pricing/index.html",
    title,
    description,
    body,
    jsonLdBlocks: [
      articleJsonLd({
        title,
        description,
        canonicalPath: "/pricing/",
        dateModified: catalog.build_date,
      }),
    ],
  };
}
