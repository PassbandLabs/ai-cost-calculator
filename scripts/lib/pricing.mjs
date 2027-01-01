/**
 * Canonical pricing loader for Passband Labs SEO pages.
 * Source of truth: PassbandLabs/ai-pricing-and-limits data/pricing.json
 */

export const CANONICAL_REPO = "PassbandLabs/ai-pricing-and-limits";
export const CANONICAL_PATH = "data/pricing.json";
export const CANONICAL_MIN_COMMIT = "f39f013";
export const CANONICAL_RAW_URL =
  "https://raw.githubusercontent.com/PassbandLabs/ai-pricing-and-limits/main/data/pricing.json";

export const REQUIRED_MODEL_FIELDS = ["id", "input_usd_per_1m", "output_usd_per_1m"];

/** Editorial-only factors that are not stored in pricing.json. */
export const EDITORIAL = {
  claudeTokenizerFactor: 1.3,
  anthropicUsGeoMultiplier: 1.1,
  openaiFastModeMultiplier: 2,
};

export class PricingCheckError extends Error {
  constructor(message) {
    super(message);
    this.name = "PricingCheckError";
  }
}

export function todayIso(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

export function usd(amount, digits = 2) {
  const n = Number(amount);
  if (!Number.isFinite(n)) {
    throw new PricingCheckError("Cannot format non-numeric USD value: " + amount);
  }
  return (
    "$" +
    n.toLocaleString("en-US", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })
  );
}

export function pct(value, digits = 1) {
  const n = Number(value);
  if (!Number.isFinite(n)) {
    throw new PricingCheckError("Cannot format non-numeric percent: " + value);
  }
  return n.toFixed(digits) + "%";
}

export function roundMoney(amount) {
  return Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
}

export function tokenSpend(inputMillions, outputMillions, inputRate, outputRate) {
  return roundMoney(inputMillions * inputRate + outputMillions * outputRate);
}

export function cheaperPct(base, alternative) {
  if (!base) return 0;
  return ((base - alternative) / base) * 100;
}

export function savingsPct(expensive, cheap) {
  if (!expensive) return 0;
  return ((expensive - cheap) / expensive) * 100;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function dateLte(a, b) {
  return String(a) <= String(b);
}

function dateLt(a, b) {
  return String(a) < String(b);
}

/**
 * Apply scheduled deltas whose effective_on has arrived, and drop promo
 * discounts whose effective_through date has passed.
 */
export function resolveCatalog(rawCatalog, buildDate = todayIso()) {
  if (!rawCatalog || !Array.isArray(rawCatalog.providers)) {
    throw new PricingCheckError("Canonical pricing.json is missing providers[]");
  }

  const catalog = clone(rawCatalog);
  catalog.build_date = buildDate;
  catalog.resolved_models = {};
  catalog.resolved_other_rates = {};
  catalog.applied_deltas = [];
  catalog.dropped_promos = [];

  for (const provider of catalog.providers) {
    const models = Array.isArray(provider.api_models) ? provider.api_models : [];
    for (const model of models) {
      model._provider_id = provider.id;
      model._base_input_usd_per_1m = model.input_usd_per_1m;
      model._base_output_usd_per_1m = model.output_usd_per_1m;
      catalog.resolved_models[model.id] = model;
    }
    for (const rate of provider.other_rates || []) {
      rate._provider_id = provider.id;
      catalog.resolved_other_rates[rate.id] = rate;
    }
  }

  for (const provider of catalog.providers) {
    for (const delta of provider.deltas || []) {
      applyDelta(catalog, provider, delta, buildDate);
    }
  }

  return catalog;
}

function modelsForDelta(provider, delta) {
  if (Array.isArray(delta.applies_to_models) && delta.applies_to_models.length) {
    return delta.applies_to_models
      .map((id) => (provider.api_models || []).find((m) => m.id === id))
      .filter(Boolean);
  }
  if (delta.id === "gemini-3.8-flash-price-increase") {
    return (provider.api_models || []).filter((m) => m.id === "gemini-3.8-flash");
  }
  return [];
}

function applyDelta(catalog, provider, delta, buildDate) {
  const promoExpired =
    delta.effective_through &&
    dateLt(delta.effective_through, buildDate) &&
    (delta.discount_fraction != null || /promo/i.test(delta.id) || /promo/i.test(delta.summary || ""));

  if (promoExpired) {
    catalog.dropped_promos.push({
      provider: provider.id,
      id: delta.id,
      effective_through: delta.effective_through,
    });
  }

  const effectiveOn = delta.effective_on;
  const inForce = effectiveOn ? dateLte(effectiveOn, buildDate) : false;

  if (delta.multiplier && inForce) {
    const targets = modelsForDelta(provider, delta);
    for (const model of targets) {
      if (typeof model.input_usd_per_1m === "number") {
        model.input_usd_per_1m = roundRate(model.input_usd_per_1m * delta.multiplier);
      }
      if (typeof model.output_usd_per_1m === "number") {
        model.output_usd_per_1m = roundRate(model.output_usd_per_1m * delta.multiplier);
      }
      model._applied_delta = delta.id;
      model._delta_multiplier = delta.multiplier;
    }
    catalog.applied_deltas.push({
      provider: provider.id,
      id: delta.id,
      effective_on: effectiveOn,
      multiplier: delta.multiplier,
      models: targets.map((m) => m.id),
    });
  }

  if (delta.id === "cache-write-price") {
    provider._cache_write_multiplier = inForce ? delta.multiplier || 1.25 : 1;
    provider._cache_write_effective_on = delta.effective_on;
  }
}

function roundRate(value) {
  return Math.round((Number(value) + Number.EPSILON) * 10000) / 10000;
}

export function getProvider(catalog, providerId) {
  const provider = (catalog.providers || []).find((p) => p.id === providerId);
  if (!provider) {
    throw new PricingCheckError("Missing provider id: " + providerId);
  }
  return provider;
}

export function getModel(catalog, modelId, requiredFields = REQUIRED_MODEL_FIELDS) {
  const model = catalog.resolved_models[modelId];
  if (!model) {
    throw new PricingCheckError("Missing model id: " + modelId);
  }
  for (const field of requiredFields) {
    if (model[field] == null || model[field] === "") {
      throw new PricingCheckError("Model " + modelId + " is missing field: " + field);
    }
  }
  return model;
}

export function getOtherRate(catalog, rateId, requiredFields = ["id", "usd", "unit"]) {
  const rate = catalog.resolved_other_rates[rateId];
  if (!rate) {
    throw new PricingCheckError("Missing other_rates id: " + rateId);
  }
  for (const field of requiredFields) {
    if (rate[field] == null || rate[field] === "") {
      throw new PricingCheckError("Rate " + rateId + " is missing field: " + field);
    }
  }
  return rate;
}

export function getModifier(catalog, providerId, modifierId, requiredFields = ["id"]) {
  const provider = getProvider(catalog, providerId);
  const modifier = (provider.modifiers || []).find((m) => m.id === modifierId);
  if (!modifier) {
    throw new PricingCheckError("Provider " + providerId + " is missing modifier: " + modifierId);
  }
  for (const field of requiredFields) {
    if (modifier[field] == null || modifier[field] === "") {
      throw new PricingCheckError(
        "Modifier " + providerId + "/" + modifierId + " is missing field: " + field
      );
    }
  }
  return modifier;
}

export function getDelta(catalog, providerId, deltaId) {
  const provider = getProvider(catalog, providerId);
  const delta = (provider.deltas || []).find((d) => d.id === deltaId);
  if (!delta) {
    throw new PricingCheckError("Provider " + providerId + " is missing delta: " + deltaId);
  }
  return delta;
}

export function requireLimit(catalog, providerId, field) {
  const provider = getProvider(catalog, providerId);
  const value = provider.limits ? provider.limits[field] : undefined;
  if (value == null || value === "") {
    throw new PricingCheckError("Provider " + providerId + " is missing limits." + field);
  }
  return value;
}

export function batchMultiplier(catalog, providerId) {
  const batch = getModifier(catalog, providerId, "batch", ["discount_fraction"]);
  return 1 - Number(batch.discount_fraction);
}

export function cachedInputMultiplier(catalog, providerId) {
  const cached =
    (getProvider(catalog, providerId).modifiers || []).find((m) => m.id === "cached-input") ||
    (getProvider(catalog, providerId).modifiers || []).find((m) => m.id === "cache-read");
  if (!cached || cached.discount_fraction == null) {
    throw new PricingCheckError("Provider " + providerId + " is missing cached-input/cache-read discount_fraction");
  }
  return 1 - Number(cached.discount_fraction);
}

export function cacheHitRate(model) {
  if (model.cache_hit_usd_per_1m == null) {
    throw new PricingCheckError("Model " + model.id + " is missing field: cache_hit_usd_per_1m");
  }
  return Number(model.cache_hit_usd_per_1m);
}

export function longContextRates(catalog, model) {
  const threshold = requireLimit(catalog, "openai", "short_context_tokens_max");
  const mod = getModifier(catalog, "openai", "long-context", ["input_multiplier", "output_multiplier"]);
  return {
    threshold,
    input: roundRate(model.input_usd_per_1m * mod.input_multiplier),
    output: roundRate(model.output_usd_per_1m * mod.output_multiplier),
    inputMultiplier: Number(mod.input_multiplier),
    outputMultiplier: Number(mod.output_multiplier),
  };
}

/**
 * Fail the build if a page references a model id or field missing from the data.
 */
export function assertPageBindings(catalog, pages) {
  const errors = [];
  for (const page of pages) {
    for (const binding of page.bindings || []) {
      try {
        if (binding.kind === "model") {
          getModel(catalog, binding.id, binding.fields || REQUIRED_MODEL_FIELDS);
        } else if (binding.kind === "other_rate") {
          getOtherRate(catalog, binding.id, binding.fields || ["id", "usd", "unit"]);
        } else if (binding.kind === "modifier") {
          getModifier(catalog, binding.provider, binding.id, binding.fields || ["id"]);
        } else if (binding.kind === "delta") {
          getDelta(catalog, binding.provider, binding.id);
        } else if (binding.kind === "limit") {
          requireLimit(catalog, binding.provider, binding.field);
        } else if (binding.kind === "provider") {
          getProvider(catalog, binding.id);
        } else {
          errors.push(page.slug + ": unknown binding kind " + binding.kind);
        }
      } catch (err) {
        errors.push(page.slug + ": " + err.message);
      }
    }
  }
  if (errors.length) {
    throw new PricingCheckError("Build check failed:\n- " + errors.join("\n- "));
  }
}

export function assertHtmlReferences(catalog, html, slug) {
  const errors = [];
  const modelIds = [...html.matchAll(/data-model-id="([^"]+)"/g)].map((m) => m[1]);
  const fields = [...html.matchAll(/data-model-field="([^"]+)"/g)].map((m) => m[1]);
  for (const id of modelIds) {
    if (!catalog.resolved_models[id]) {
      errors.push(slug + ": HTML references missing model id " + id);
    }
  }
  for (const field of fields) {
    const [modelId, key] = field.split(".");
    const model = catalog.resolved_models[modelId];
    if (!model) {
      errors.push(slug + ": HTML references missing model id " + modelId);
    } else if (model[key] == null || model[key] === "") {
      errors.push(slug + ": HTML references missing field " + field);
    }
  }
  if (errors.length) {
    throw new PricingCheckError("Build check failed:\n- " + errors.join("\n- "));
  }
}
