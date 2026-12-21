// Passband Labs - AI Subscription & Agent Cost Calculator
// Plan prices and token rates live in data/pricing.json.
// Pure logic module: no DOM access, safe to unit test with Node.

export const WEEKS_PER_MONTH = 4.33;
export const STORAGE_KEY = "passband-labs-ai-cost-v1";
export const LEGACY_STORAGE_KEYS = [
  "quiet-systems-ai-cost-v2_2",
  "quiet-systems-ai-cost-v2_1",
  "quiet-systems-ai-cost-v2",
];
export const SNAPSHOT_SCHEMA = "passband-labs-ai-cost-v1";
const LEGACY_SNAPSHOT_SCHEMAS = new Set(["quiet-systems-ai-cost-v2"]);
export const ALL_ACCOUNTS = "All accounts";
export const ACCOUNT_SUGGESTIONS = ["Personal", "Work / Client", "Side Project"];
const FENCE = String.fromCharCode(96, 96, 96);

export const CATEGORIES = ["General Chat", "Coding", "Research", "API", "Local"];

export const CSV_HEADERS = [
  "Tool",
  "Plan Tier",
  "Monthly Cost USD",
  "Billing Cycle",
  "Quota/Reset Window",
  "Hard Cap Set?",
  "Primary Use",
  "Status",
  "Notes",
  "Account",
  "Annual Cost USD",
  "Yearly Monthly USD",
  "Hours Saved Per Week",
  "Preset ID",
];

const base = {
  hoursPerWeek: 4,
  billingCycle: "Monthly",
  quotaReset: "Monthly",
  hardCap: "No",
  yearlyMonthly: null,
  note: "",
};

export const PRESETS = [
  { id: "chatgpt-free", tool: "ChatGPT", planTier: "Free", monthlyCost: 0, category: "General Chat", hoursPerWeek: 2 },
  { id: "chatgpt-go", tool: "ChatGPT", planTier: "Go", monthlyCost: 8, category: "General Chat", hoursPerWeek: 3 },
  { id: "chatgpt-plus", tool: "ChatGPT", planTier: "Plus", monthlyCost: 20, category: "General Chat", hoursPerWeek: 5 },
  { id: "chatgpt-pro", tool: "ChatGPT", planTier: "Pro", monthlyCost: 100, category: "General Chat", hoursPerWeek: 8 },
  { id: "chatgpt-pro-200", tool: "ChatGPT", planTier: "Pro $200", monthlyCost: 200, category: "General Chat", hoursPerWeek: 10, note: "Legacy row inside the Pro $100–$500 range." },
  { id: "chatgpt-business", tool: "ChatGPT", planTier: "Business", monthlyCost: 20, category: "General Chat", hoursPerWeek: 6 },
  { id: "claude-free", tool: "Claude", planTier: "Free", monthlyCost: 0, category: "General Chat", hoursPerWeek: 2 },
  { id: "claude-pro", tool: "Claude", planTier: "Pro", monthlyCost: 20, yearlyMonthly: 17, category: "General Chat", hoursPerWeek: 5, note: "Includes Claude Code" },
  { id: "claude-max", tool: "Claude", planTier: "Max", monthlyCost: 100, category: "General Chat", hoursPerWeek: 8 },
  { id: "claude-ultra", tool: "Claude", planTier: "Ultra", monthlyCost: 200, category: "General Chat", hoursPerWeek: 10 },
  { id: "claude-team", tool: "Claude", planTier: "Team", monthlyCost: 20, category: "General Chat", hoursPerWeek: 6 },
  { id: "google-ai-plus", tool: "Gemini", planTier: "Plus", monthlyCost: 4.99, category: "General Chat", hoursPerWeek: 2 },
  { id: "google-ai-pro", tool: "Gemini", planTier: "Pro", monthlyCost: 19.99, category: "General Chat", hoursPerWeek: 4 },
  { id: "google-ai-ultra", tool: "Gemini", planTier: "Ultra", monthlyCost: 99.99, category: "General Chat", hoursPerWeek: 8 },
  { id: "x-free", tool: "X / Grok", planTier: "Free", monthlyCost: 0, category: "Coding", hoursPerWeek: 1 },
  { id: "x-plus", tool: "X / Grok", planTier: "Plus", monthlyCost: 8, category: "Coding", hoursPerWeek: 3 },
  { id: "x-premium", tool: "X / Grok", planTier: "Premium", monthlyCost: 30, category: "Coding", hoursPerWeek: 5, note: "Includes Grok + Grok Build + X" },
  { id: "x-super", tool: "X / Grok", planTier: "Super", monthlyCost: 100, category: "Coding", hoursPerWeek: 8 },
  { id: "x-ultra", tool: "X / Grok", planTier: "Ultra", monthlyCost: 200, category: "Coding", hoursPerWeek: 10 },
  { id: "cursor-pro-legacy", tool: "Cursor", planTier: "Pro Legacy", monthlyCost: 20, category: "Coding", hoursPerWeek: 8, note: "Existing subscribers only" },
  { id: "copilot-free", tool: "GitHub Copilot", planTier: "Free", monthlyCost: 0, category: "Coding", hoursPerWeek: 2 },
  { id: "copilot-pro", tool: "GitHub Copilot", planTier: "Pro", monthlyCost: 10, category: "Coding", hoursPerWeek: 6 },
  { id: "copilot-pro-plus", tool: "GitHub Copilot", planTier: "Pro+", monthlyCost: 39, category: "Coding", hoursPerWeek: 8 },
  { id: "copilot-max", tool: "GitHub Copilot", planTier: "Max", monthlyCost: 100, category: "Coding", hoursPerWeek: 10 },
  { id: "windsurf-pro", tool: "Windsurf", planTier: "Pro", monthlyCost: 20, category: "Coding", hoursPerWeek: 7 },
  { id: "replit-core", tool: "Replit", planTier: "Core", monthlyCost: 20, category: "Coding", hoursPerWeek: 6 },
  { id: "perplexity-free", tool: "Perplexity", planTier: "Free", monthlyCost: 0, category: "Research", hoursPerWeek: 1 },
  { id: "perplexity-pro", tool: "Perplexity", planTier: "Pro", monthlyCost: 17, yearlyMonthly: 17, category: "Research", hoursPerWeek: 3 },
  { id: "perplexity-max", tool: "Perplexity", planTier: "Max", monthlyCost: 167, yearlyMonthly: 167, category: "Research", hoursPerWeek: 5 },
  { id: "notion-free", tool: "Notion", planTier: "Free", monthlyCost: 0, category: "Research", hoursPerWeek: 1 },
  { id: "notion-plus", tool: "Notion", planTier: "Plus", monthlyCost: 10, category: "Research", hoursPerWeek: 2 },
  { id: "notion-business", tool: "Notion", planTier: "Business", monthlyCost: 20, category: "Research", hoursPerWeek: 3 },
  { id: "notion-business-ai", tool: "Notion", planTier: "Business", monthlyCost: 20, category: "Research", hoursPerWeek: 3, note: "Legacy id for older snapshots." },
  { id: "openai-api", tool: "OpenAI API", planTier: "Usage", monthlyCost: 20, category: "API", quotaReset: "Usage-based", note: "Sample spend; edit to match your bill" },
  { id: "anthropic-api", tool: "Anthropic API", planTier: "Usage", monthlyCost: 20, category: "API", quotaReset: "Usage-based", note: "Sample spend; edit to match your bill" },
  { id: "gemini-api", tool: "Gemini API", planTier: "Usage", monthlyCost: 15, category: "API", quotaReset: "Usage-based", note: "Sample spend; edit to match your bill" },
  { id: "xai-api", tool: "xAI API", planTier: "Usage", monthlyCost: 20, category: "API", quotaReset: "Usage-based", note: "Sample spend; edit to match your bill" },
  { id: "openrouter", tool: "OpenRouter", planTier: "API Credits", monthlyCost: 20, category: "API", quotaReset: "Usage-based", note: "Sample spend; edit to match your bill" },
  { id: "local-llm", tool: "Local LLM (Ollama / LM Studio)", planTier: "Self-hosted", monthlyCost: 0, category: "Local", hoursPerWeek: 3, quotaReset: "N/A", hardCap: "N/A" },
].map((preset) => ({ ...base, priceMonthlyMax: null, billingNote: "", ...preset }));

export let pricingCatalog = null;

function finiteMoney(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function presetPriceStamp(preset) {
  return {
    monthlyCost: preset.monthlyCost,
    yearlyMonthly: preset.yearlyMonthly,
    planTier: preset.planTier,
    note: preset.note,
    quotaReset: preset.quotaReset,
    priceMonthlyMax: preset.priceMonthlyMax ?? null,
  };
}

export function pricingPriceStamp() {
  return new Map(PRESETS.map((preset) => [preset.id, presetPriceStamp(preset)]));
}

// Copy list prices, ranges, and limit notes from /data/pricing.json onto presets.
// Preset ids, categories, and hour defaults stay in this file.
export function applyPricingCatalog(catalog) {
  if (!catalog || !Array.isArray(catalog.providers)) return false;
  pricingCatalog = catalog;
  for (const provider of catalog.providers) {
    for (const plan of provider.plans || []) {
      if (!plan.preset_id) continue;
      const preset = PRESETS.find((item) => item.id === plan.preset_id);
      if (!preset) continue;
      const monthly = finiteMoney(plan.price_monthly_usd);
      if (monthly != null) preset.monthlyCost = monthly;
      if (Object.prototype.hasOwnProperty.call(plan, "price_annual_monthly_usd")) {
        preset.yearlyMonthly = finiteMoney(plan.price_annual_monthly_usd);
      }
      preset.priceMonthlyMax = finiteMoney(plan.price_monthly_max_usd);
      preset.billingNote = plan.billing || "";
      if (plan.limits && plan.limits.quota_reset) preset.quotaReset = plan.limits.quota_reset;
      if (plan.limits && plan.limits.notes) preset.note = plan.limits.notes;
      else if (plan.note) preset.note = plan.note;
    }
    if (provider.sample_preset_id && provider.sample_monthly_spend_usd != null) {
      const sample = PRESETS.find((item) => item.id === provider.sample_preset_id);
      const spend = finiteMoney(provider.sample_monthly_spend_usd);
      if (sample && spend != null && sample.category === "API") sample.monthlyCost = spend;
    }
  }
  return true;
}

function embeddedPricing() {
  const data = typeof globalThis !== "undefined" ? globalThis.PASSBAND_PRICING : null;
  return data && Array.isArray(data.providers) ? data : null;
}

if (embeddedPricing()) applyPricingCatalog(embeddedPricing());

export async function loadPricing() {
  const before = pricingPriceStamp();
  try {
    const url = new URL("./data/pricing.json", import.meta.url);
    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (!applyPricingCatalog(data)) throw new Error("Bad pricing catalog");
    return { source: "network", data, before };
  } catch {
    const fallback = embeddedPricing();
    if (fallback && applyPricingCatalog(fallback)) {
      return { source: "fallback", data: fallback, before };
    }
    return { source: "missing", data: pricingCatalog, before };
  }
}

export function rebasePresetPrices(tools, before) {
  if (!before) return tools;
  return tools.map((tool) => {
    const preset = presetById(tool.id);
    const prev = before.get(tool.id);
    if (!preset || !prev || tool.custom) return tool;
    if (Number(tool.monthlyCost) !== Number(prev.monthlyCost)) return tool;
    const sameYearly = (tool.yearlyMonthly ?? null) === (prev.yearlyMonthly ?? null);
    return normalizeTool({
      ...tool,
      monthlyCost: preset.monthlyCost,
      yearlyMonthly: sameYearly ? preset.yearlyMonthly : tool.yearlyMonthly,
      planTier: tool.planTier === prev.planTier ? preset.planTier : tool.planTier,
      note: tool.note === prev.note ? preset.note : tool.note,
      quotaReset: tool.quotaReset === prev.quotaReset ? preset.quotaReset : tool.quotaReset,
    });
  });
}

export const EXAMPLE_STACK_IDS = ["chatgpt-plus", "claude-pro", "perplexity-pro", "copilot-pro", "openai-api"];

// ---------- helpers ----------

function num(value) {
  if (value == null || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const text = String(value).trim();
  if (!/\d/.test(text)) return null;
  const negative = /^\(.*\)$/.test(text) || /^-/.test(text);
  const cleaned = text.replace(/[^0-9.]/g, "");
  if (!cleaned || cleaned === ".") return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return null;
  return negative ? -n : n;
}

function round2(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

function norm(value) {
  return String(value == null ? "" : value)
    .toLowerCase()
    .replace(/[^a-z0-9+]+/g, " ")
    .trim();
}

function plural(n, word) {
  return n + " " + word + (n === 1 ? "" : "s");
}

export function hoursPerMonth(hoursPerWeek) {
  return Number(hoursPerWeek) * WEEKS_PER_MONTH;
}

// Monthly-equivalent cost. Yearly billing uses an entered annual cost / 12,
// else the verified yearly monthly rate, else the monthly list price.
export function effectiveMonthlyCost(tool) {
  const monthly = Math.max(0, Number(tool.monthlyCost) || 0);
  if (tool.billingCycle !== "Yearly") return monthly;
  const annual = num(tool.annualCost);
  if (annual != null) return Math.max(0, annual) / 12;
  const yearly = num(tool.yearlyMonthly);
  if (yearly != null) return Math.max(0, yearly);
  return monthly;
}

export function annualCostFor(tool) {
  if (tool.billingCycle === "Yearly") {
    const annual = num(tool.annualCost);
    if (annual != null) return Math.max(0, annual);
  }
  return effectiveMonthlyCost(tool) * 12;
}

export function costPerHourSaved(monthlyCost, hoursPerWeek) {
  const hours = hoursPerMonth(hoursPerWeek);
  const cost = Number(monthlyCost) || 0;
  if (hours <= 0) return cost > 0 ? Infinity : null;
  return cost / hours;
}

export function formatMoney(value, digits = 0) {
  if (value == null || Number.isNaN(value)) return "—";
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatMoneySmart(value) {
  const n = Number(value) || 0;
  return formatMoney(n, Math.abs(n - Math.round(n)) > 0.004 ? 2 : 0);
}

export function formatRate(value) {
  if (value == null) return "—";
  if (!Number.isFinite(value)) return "—";
  return formatMoney(value, 2) + "/hr";
}

export function formatHours(value) {
  if (!Number.isFinite(value)) return "0";
  return value.toLocaleString("en-US", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 1,
    maximumFractionDigits: 1,
  });
}

export function displayName(tool) {
  const plan = tool.planTier ? " " + tool.planTier : "";
  return (String(tool.tool || "") + plan).trim();
}

export function accountOf(tool) {
  const a = String(tool.account == null ? "" : tool.account).trim();
  return a || "Personal";
}

// ---------- overlaps and verdicts ----------

function paidTools(tools) {
  return tools.filter((tool) => tool.active && effectiveMonthlyCost(tool) > 0);
}

function compareValue(a, b) {
  const aRate = costPerHourSaved(effectiveMonthlyCost(a), a.hoursPerWeek);
  const bRate = costPerHourSaved(effectiveMonthlyCost(b), b.hoursPerWeek);
  const aScore = aRate == null ? Infinity : aRate;
  const bScore = bRate == null ? Infinity : bRate;
  if (aScore !== bScore) return aScore - bScore;
  const ac = effectiveMonthlyCost(a);
  const bc = effectiveMonthlyCost(b);
  if (ac !== bc) return ac - bc;
  return String(a.id).localeCompare(String(b.id));
}

// Overlaps are counted within one account: the same category paid for on two
// different accounts (for example Personal and Work) is not treated as overlap.
export function findOverlaps(tools) {
  const groups = new Map();
  for (const tool of paidTools(tools)) {
    const key = accountOf(tool) + "|" + tool.category;
    const list = groups.get(key) || [];
    list.push(tool);
    groups.set(key, list);
  }

  const overlaps = [];
  for (const [, members] of groups) {
    if (members.length < 2) continue;
    const ranked = [...members].sort(compareValue);
    const keep = ranked[0];
    const drop = ranked.slice(1);
    const monthlySavings = drop.reduce((sum, tool) => sum + effectiveMonthlyCost(tool), 0);
    overlaps.push({
      account: accountOf(keep),
      category: keep.category,
      tools: ranked,
      keepId: keep.id,
      keepLabel: displayName(keep),
      monthlySavings,
      annualSavings: monthlySavings * 12,
    });
  }

  overlaps.sort((a, b) => b.monthlySavings - a.monthlySavings);
  return overlaps;
}

export function verdictFor(tool, overlaps) {
  if (!tool.active) return null;
  const cost = effectiveMonthlyCost(tool);
  const hours = Number(tool.hoursPerWeek) || 0;
  if (cost <= 0) return "Keep";
  if (hours <= 0) return "Cut";

  const rate = costPerHourSaved(cost, hours);
  const overlap = overlaps.find(
    (group) => group.category === tool.category && group.account === accountOf(tool),
  );

  if (overlap) {
    if (tool.id === overlap.keepId) return rate <= 25 ? "Keep" : "Review / Downgrade";
    return rate > 15 ? "Cut" : "Review / Downgrade";
  }

  if (rate <= 10) return "Keep";
  if (rate <= 25) return "Review / Downgrade";
  return "Cut";
}

export function listAccounts(tools) {
  const seen = [];
  for (const tool of tools) {
    if (!tool.active) continue;
    const a = accountOf(tool);
    if (!seen.includes(a)) seen.push(a);
  }
  return seen;
}

export function filterByAccount(tools, account) {
  if (!account || account === ALL_ACCOUNTS) return tools;
  return tools.filter((tool) => accountOf(tool) === account);
}

// ---------- v2.2 bundle overlap notes ----------
// Plain-language notes about paying twice for the same kind of bundle:
//  - 2+ paid All-in-One Suites on one account
//  - 2+ standalone coding tools, or a standalone coding tool next to a suite that includes coding
// Category overlaps (the older rule) are still used for verdicts; the display drops any
// category group already covered by a bundle note so the box stays short.

function joinNames(list) {
  if (list.length <= 1) return list.join("");
  if (list.length === 2) return list[0] + " and " + list[1];
  return list.slice(0, -1).join(", ") + " and " + list[list.length - 1];
}

export function bundleLabel(tool) {
  const provider = providerForTool(tool);
  const name = provider ? provider.label : String(tool.tool || "");
  const tier = String(tool.planTier || "").trim();
  if (!tier || /^(usage|self-hosted|custom|imported)$/i.test(tier)) return name;
  if (provider && provider.id === "cursor") return name;
  return name + " " + tier;
}

function distinctProviders(list) {
  return new Set(list.map((t) => providerForTool(t)?.id || "name:" + norm(t.tool))).size;
}

export function findBundleNotes(tools) {
  const notes = [];
  const byAccount = new Map();
  for (const tool of paidTools(tools)) {
    const a = accountOf(tool);
    if (!byAccount.has(a)) byAccount.set(a, []);
    byAccount.get(a).push(tool);
  }
  for (const [account, members] of byAccount) {
    const suites = members.filter((t) => providerForTool(t)?.suite);
    if (suites.length >= 2) {
      const ranked = [...suites].sort(compareValue);
      const keep = ranked[0];
      const monthlySavings = ranked.slice(1).reduce((sum, t) => sum + effectiveMonthlyCost(t), 0);
      notes.push({
        kind: "suites",
        account,
        tools: ranked,
        keepId: keep.id,
        monthlySavings,
        annualSavings: monthlySavings * 12,
        text:
          "You pay for " + suites.length + " all-in-one suites: " + joinNames(ranked.map(bundleLabel)) +
          ". Consolidating to " + bundleLabel(keep) + " could save about " + formatMoneySmart(monthlySavings) + "/mo.",
      });
    }
    const codingSuites = members.filter((t) => providerForTool(t)?.includesCoding);
    const standalone = members.filter((t) => providerForTool(t)?.coding);
    const flag =
      standalone.length >= 1 &&
      (distinctProviders(standalone) >= 2 || codingSuites.length >= 1);
    if (flag) {
      const suiteParts = codingSuites.map((t) => {
        const p = providerForTool(t);
        return bundleLabel(t) + (p.codingNote ? " (" + p.codingNote + ")" : "");
      });
      const all = [...suiteParts, ...standalone.map(bundleLabel)];
      const tail = all.length === 2 ? "check if you still need both" : "check if you still need all of them";
      notes.push({
        kind: "coding",
        account,
        tools: [...codingSuites, ...standalone],
        text: "You have " + joinNames(all) + " — " + tail + ".",
      });
    }
  }
  return notes;
}

export function summarize(tools, account = ALL_ACCOUNTS) {
  const scoped = filterByAccount(tools, account);
  const active = scoped.filter((tool) => tool.active);
  const monthlyTotal = active.reduce((sum, tool) => sum + effectiveMonthlyCost(tool), 0);
  const annualTotal = active.reduce((sum, tool) => sum + annualCostFor(tool), 0);
  const hoursSavedMonth = active.reduce((sum, tool) => sum + hoursPerMonth(tool.hoursPerWeek || 0), 0);
  const overlaps = findOverlaps(scoped);
  const overlappingPlanCount = overlaps.reduce((sum, group) => sum + group.tools.length, 0);
  const monthlyOverlapSavings = overlaps.reduce((sum, group) => sum + group.monthlySavings, 0);
  const bundleNotes = findBundleNotes(scoped);
  const covered = new Set(bundleNotes.flatMap((n) => n.tools.map((t) => t.id)));
  const displayOverlaps = overlaps.filter((group) => !group.tools.every((t) => covered.has(t.id)));
  const effectiveCostPerHour = hoursSavedMonth > 0 ? monthlyTotal / hoursSavedMonth : null;

  const rows = active.map((tool) => {
    const effectiveMonthly = effectiveMonthlyCost(tool);
    return {
      ...tool,
      account: accountOf(tool),
      effectiveMonthly,
      annualAmount: annualCostFor(tool),
      hoursSavedMonth: hoursPerMonth(tool.hoursPerWeek || 0),
      costPerHour: costPerHourSaved(effectiveMonthly, tool.hoursPerWeek),
      verdict: verdictFor(tool, overlaps),
    };
  });

  const verdictCounts = { Keep: 0, "Review / Downgrade": 0, Cut: 0 };
  for (const row of rows) {
    if (row.verdict) verdictCounts[row.verdict] += 1;
  }

  const byType = { subscriptions: 0, api: 0, local: 0 };
  for (const row of rows) {
    if (row.category === "API") byType.api += row.effectiveMonthly;
    else if (row.category === "Local") byType.local += row.effectiveMonthly;
    else byType.subscriptions += row.effectiveMonthly;
  }

  const accounts = listAccounts(scoped).map((name) => {
    const members = rows.filter((row) => row.account === name);
    const monthly = members.reduce((sum, row) => sum + row.effectiveMonthly, 0);
    const annual = members.reduce((sum, row) => sum + row.annualAmount, 0);
    const hours = members.reduce((sum, row) => sum + row.hoursSavedMonth, 0);
    return {
      account: name,
      tools: members.length,
      monthly,
      annual,
      hoursSavedMonth: hours,
      costPerHour: hours > 0 ? monthly / hours : null,
    };
  });

  return {
    account: account || ALL_ACCOUNTS,
    active,
    rows,
    monthlyTotal,
    annualTotal,
    hoursSavedMonth,
    effectiveCostPerHour,
    overlaps,
    bundleNotes,
    displayOverlaps,
    overlappingPlanCount,
    monthlyOverlapSavings,
    annualOverlapSavings: monthlyOverlapSavings * 12,
    verdictCounts,
    activeCount: active.length,
    byType,
    accounts,
  };
}

// ---------- state ----------

export function createDefaultState() {
  return {
    tools: PRESETS.map((preset) => ({
      ...preset,
      annualCost: null,
      account: "Personal",
      active: false,
      custom: false,
    })),
    filter: ALL_ACCOUNTS,
  };
}

export function normalizeTool(raw) {
  const monthlyCost = Math.max(0, num(raw.monthlyCost) || 0);
  const hoursRaw = num(raw.hoursPerWeek);
  const hoursPerWeek = Math.min(80, Math.max(0, hoursRaw == null ? 0 : hoursRaw));
  const category = CATEGORIES.includes(raw.category) ? raw.category : "General Chat";
  const annual = num(raw.annualCost);
  const yearly = num(raw.yearlyMonthly);
  return {
    id: String(raw.id),
    tool: String(raw.tool || "Custom tool").slice(0, 80),
    planTier: String(raw.planTier == null ? "Custom" : raw.planTier).slice(0, 40),
    monthlyCost,
    yearlyMonthly: yearly == null ? null : Math.max(0, yearly),
    annualCost: annual == null ? null : Math.max(0, annual),
    category,
    hoursPerWeek,
    billingCycle: raw.billingCycle === "Yearly" ? "Yearly" : "Monthly",
    quotaReset: String(raw.quotaReset || (category === "API" ? "Usage-based" : "Monthly")).slice(0, 40),
    hardCap: raw.hardCap === "Yes" || raw.hardCap === "N/A" ? raw.hardCap : "No",
    account: accountOf(raw).slice(0, 40),
    note: String(raw.note || "").slice(0, 200),
    active: Boolean(raw.active),
    custom: Boolean(raw.custom),
    ...(raw.fromPreset ? { fromPreset: String(raw.fromPreset).slice(0, 40) } : {}),
  };
}

export function restoreState(parsed) {
  if (!parsed || !Array.isArray(parsed.tools)) return createDefaultState();
  const defaults = createDefaultState();
  const savedById = new Map(parsed.tools.map((tool) => [tool && tool.id, tool]));
  const merged = defaults.tools.map((tool) => {
    const saved = savedById.get(tool.id);
    if (!saved) return tool;
    // Preset names, tiers, notes and yearly rates always come from the current preset list.
    return normalizeTool({
      ...tool,
      monthlyCost: saved.monthlyCost,
      annualCost: saved.annualCost,
      hoursPerWeek: saved.hoursPerWeek,
      billingCycle: saved.billingCycle,
      account: saved.account,
      category: saved.category,
      active: saved.active,
    });
  });
  const extras = parsed.tools
    .filter((tool) => tool && tool.custom && !defaults.tools.some((item) => item.id === tool.id))
    .map((tool) => normalizeTool({ ...tool, custom: true }));
  const tools = [...merged, ...extras];
  const filter =
    parsed.filter && (parsed.filter === ALL_ACCOUNTS || listAccounts(tools).includes(parsed.filter))
      ? parsed.filter
      : ALL_ACCOUNTS;
  return { tools, filter };
}

export function loadExampleStack(tools) {
  return tools.map((tool) => (EXAMPLE_STACK_IDS.includes(tool.id) ? { ...tool, active: true } : tool));
}

// ---------- exports ----------

function csvEscape(value) {
  const text = value == null ? "" : String(value);
  if (/[",\n\r;]/.test(text)) return '"' + text.replaceAll('"', '""') + '"';
  return text;
}

export function buildCsv(tools, account = ALL_ACCOUNTS) {
  const summary = summarize(tools, account);
  const lines = [CSV_HEADERS.join(",")];

  for (const row of summary.rows) {
    const overlap = summary.overlaps.find(
      (group) => group.category === row.category && group.account === row.account,
    );
    const notes = [
      "Verdict: " + row.verdict,
      row.costPerHour == null
        ? "No hours saved recorded"
        : Number.isFinite(row.costPerHour)
          ? formatMoney(row.costPerHour, 2) + " per hour saved"
          : "Paid plan with no hours saved",
      overlap
        ? "Overlap in " + row.category + "; keep " + overlap.keepLabel + " to save " + formatMoney(overlap.monthlySavings, 2) + "/mo"
        : null,
      row.note || null,
    ]
      .filter(Boolean)
      .join(". ");

    const values = [
      row.tool,
      row.planTier || "",
      row.effectiveMonthly.toFixed(2),
      row.billingCycle || "Monthly",
      row.quotaReset || "Monthly",
      row.hardCap || "No",
      row.category,
      "Active",
      notes,
      row.account,
      row.annualAmount.toFixed(2),
      row.yearlyMonthly == null ? "" : Number(row.yearlyMonthly).toFixed(2),
      String(row.hoursPerWeek),
      row.custom ? "" : row.id,
    ];
    lines.push(values.map(csvEscape).join(","));
  }

  return lines.join("\n") + "\n";
}

export function buildSnapshot(tools, account = ALL_ACCOUNTS) {
  const summary = summarize(tools, ALL_ACCOUNTS);
  return {
    schema: SNAPSHOT_SCHEMA,
    exportedAt: new Date().toISOString().slice(0, 10),
    filter: account,
    tools: tools.map((tool) => ({
      id: tool.id,
      tool: tool.tool,
      planTier: tool.planTier,
      monthlyCost: round2(tool.monthlyCost),
      yearlyMonthly: tool.yearlyMonthly == null ? null : round2(tool.yearlyMonthly),
      annualCost: tool.annualCost == null ? null : round2(tool.annualCost),
      billingCycle: tool.billingCycle,
      category: tool.category,
      account: accountOf(tool),
      hoursPerWeek: tool.hoursPerWeek,
      quotaReset: tool.quotaReset,
      hardCap: tool.hardCap,
      note: tool.note || "",
      active: Boolean(tool.active),
      custom: Boolean(tool.custom),
    })),
    summary: {
      monthlyTotal: round2(summary.monthlyTotal),
      annualTotal: round2(summary.annualTotal),
      activeCount: summary.activeCount,
    },
  };
}

export function buildShareSummary(tools, account = ALL_ACCOUNTS) {
  const summary = summarize(tools, account);
  if (summary.activeCount === 0) {
    return [
      "No AI tools selected yet.",
      "Add your stack to see monthly spend and cost per hour saved.",
      "Passband Labs AI Subscription & Agent Cost Calculator",
    ].join("\n");
  }

  const toolWord = summary.activeCount === 1 ? "tool" : "tools";
  const overlapText =
    summary.overlappingPlanCount === 0
      ? "no overlapping paid plans"
      : plural(summary.overlappingPlanCount, "overlapping plan");
  const rateText =
    summary.effectiveCostPerHour == null
      ? "hours saved not set"
      : formatMoney(summary.effectiveCostPerHour, 2) + "/hr saved";
  const scope = account && account !== ALL_ACCOUNTS ? " (" + account + ")" : "";

  return [
    formatMoneySmart(summary.monthlyTotal) + "/mo across " + summary.activeCount + " AI " + toolWord + scope + " • " + overlapText + " • " + rateText,
    formatMoneySmart(summary.annualTotal) + "/yr • " + formatHours(summary.hoursSavedMonth) + " hrs saved/mo • Keep " + summary.verdictCounts.Keep + " · Review " + summary.verdictCounts["Review / Downgrade"] + " · Cut " + summary.verdictCounts.Cut,
    "Passband Labs AI Subscription & Agent Cost Calculator",
  ].join("\n");
}

export function buildAuditPrompt(tools) {
  const all = summarize(tools, ALL_ACCOUNTS);
  if (all.activeCount === 0) {
    return "No AI tools are selected yet. Add your stack in the Passband Labs AI Cost Calculator, then copy the audit prompt again.";
  }
  const money = (v) => "$" + (Number(v) || 0).toFixed(2);
  const lines = [];
  lines.push("You are an AI spend auditor for a solo operator or small team. Review the AI stack below and propose a keep / downgrade / cut plan.");
  lines.push("");
  lines.push("STACK (monthly figures are monthly equivalents; yearly plans use the yearly rate)");
  lines.push("| # | Tool | Account | Category | Billing | Monthly | Annual | Hrs saved/wk | Cost/hr saved | Verdict |");
  lines.push("|---|---|---|---|---|---|---|---|---|---|");
  all.rows.forEach((row, i) => {
    const rate = row.costPerHour == null ? "n/a" : Number.isFinite(row.costPerHour) ? money(row.costPerHour) : "no hours saved";
    lines.push("| " + [i + 1, displayName(row), row.account, row.category, row.billingCycle === "Yearly" ? "Yearly" : "Monthly", money(row.effectiveMonthly), money(row.annualAmount), row.hoursPerWeek, rate, row.verdict].join(" | ") + " |");
  });
  lines.push("");
  lines.push("TOTALS");
  lines.push("- All accounts: " + money(all.monthlyTotal) + "/mo, " + money(all.annualTotal) + "/yr, " + all.hoursSavedMonth.toFixed(1) + " hrs saved/mo, " + (all.effectiveCostPerHour == null ? "n/a" : money(all.effectiveCostPerHour) + " per hr saved"));
  lines.push("- Subscriptions " + money(all.byType.subscriptions) + "/mo, API usage " + money(all.byType.api) + "/mo, local " + money(all.byType.local) + "/mo");
  for (const a of all.accounts) {
    lines.push("- " + a.account + ": " + plural(a.tools, "tool") + ", " + money(a.monthly) + "/mo, " + money(a.annual) + "/yr, " + (a.costPerHour == null ? "n/a" : money(a.costPerHour) + "/hr saved"));
  }
  lines.push("");
  lines.push("OVERLAP FLAGS (paid tools in the same category on the same account)");
  if (all.overlaps.length === 0) lines.push("- None");
  for (const o of all.overlaps) {
    lines.push("- " + o.account + " / " + o.category + ": " + o.tools.map(displayName).join(", ") + ". Best value: " + o.keepLabel + ". Dropping the rest could save " + money(o.monthlySavings) + "/mo.");
  }
  lines.push("");
  lines.push("WHAT I NEED");
  lines.push("1. For each tool: Keep, Downgrade, or Cut, with a one-line reason.");
  lines.push("2. Estimated monthly and yearly savings, and anything that would break if a tool is cut.");
  lines.push("3. Cheaper current plans or bundles that cover the same use.");
  lines.push("");
  lines.push("OPTIONAL JSON UPDATE");
  lines.push("If I ask for a JSON update, reply with only a JSON code block in this Passband Labs snapshot format. Keep the same ids. Change only monthlyCost, billingCycle, annualCost, planTier or account, or set active to false for tools to drop:");
  lines.push(FENCE + "json");
  lines.push(JSON.stringify({
    schema: SNAPSHOT_SCHEMA,
    tools: all.rows.map((row) => ({
      id: row.id,
      tool: row.tool,
      planTier: row.planTier,
      monthlyCost: round2(row.monthlyCost),
      billingCycle: row.billingCycle,
      annualCost: row.annualCost == null ? null : round2(row.annualCost),
      category: row.category,
      account: row.account,
      hoursPerWeek: row.hoursPerWeek,
      active: true,
    })),
  }, null, 2));
  lines.push(FENCE);
  lines.push("I can paste that JSON back into the calculator's Import panel to update my dashboard.");
  return lines.join("\n");
}

// ---------- import ----------

export function parseCsv(text, delimiter) {
  const src = String(text || "").replace(/^\uFEFF/, "");
  const delim = delimiter || detectDelimiter(src);
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += ch;
      continue;
    }
    if (ch === '"') { inQuotes = true; continue; }
    if (ch === delim) { row.push(field); field = ""; continue; }
    if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
      continue;
    }
    field += ch;
  }
  row.push(field);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

function detectDelimiter(src) {
  const firstLine = src.split(/\r?\n/).find((l) => l.trim() !== "") || "";
  const counts = [[",", 0], [";", 0], ["\t", 0]];
  let inQuotes = false;
  for (const ch of firstLine) {
    if (ch === '"') inQuotes = !inQuotes;
    else if (!inQuotes) {
      const hit = counts.find((c) => c[0] === ch);
      if (hit) hit[1]++;
    }
  }
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0][1] > 0 ? counts[0][0] : ",";
}

function headerKey(h) {
  return String(h || "")
    .replace(/^\uFEFF/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

const ALIASES = {
  tool: ["tool", "name", "service", "product", "description", "line_item", "item", "app", "subscription", "lineitem"],
  model: ["model", "model_name", "model_id", "modelname", "modelid"],
  planTier: ["plan_tier", "plan", "tier", "plantier"],
  monthlyCost: ["monthly_cost_usd", "monthly_cost", "cost", "amount", "amount_usd", "usd", "spend", "price", "total", "cost_usd", "cost_total", "total_cost", "amount_in_usd", "spend_usd", "charges", "monthly", "cost_in_usd", "monthlycostusd", "monthlycost", "amountusd", "costusd", "costtotal", "totalcost", "amountinusd", "spendusd", "costinusd"],
  annualCost: ["annual_cost_usd", "annual_cost", "yearly_cost", "annualcostusd", "annualcost", "yearlycost"],
  yearlyMonthly: ["yearly_monthly_usd", "yearly_monthly", "yearlymonthlyusd", "yearlymonthly"],
  category: ["category", "primary_use", "type", "primaryuse"],
  account: ["account", "workspace", "project", "project_name", "project_id", "organization_name", "team", "projectname", "projectid", "organizationname"],
  billingCycle: ["billing_cycle", "billing", "billingcycle"],
  hoursPerWeek: ["hours_saved_per_week", "hours_per_week", "hours_saved_week", "hourssavedperweek", "hoursperweek", "hourssavedweek"],
  quotaReset: ["quota_reset_window", "quota_reset", "quotaresetwindow", "quotareset"],
  hardCap: ["hard_cap_set", "hard_cap", "hardcapset", "hardcap"],
  presetId: ["preset_id", "id", "presetid"],
  date: ["date", "day", "usage_date", "start_time", "created_at", "timestamp", "start_date", "bucket_start_time", "period", "usage_date_utc", "usagedate", "starttime", "createdat", "startdate", "bucketstarttime", "usagedateutc"],
  status: ["status"],
};

function findColumn(headers, field) {
  for (const alias of ALIASES[field]) {
    const idx = headers.indexOf(alias);
    if (idx !== -1) return idx;
  }
  return -1;
}

function extractJson(text) {
  const src = String(text || "").trim();
  const candidates = [];
  const fenceRe = new RegExp(FENCE + "(?:json)?\\s*([\\s\\S]*?)" + FENCE, "i");
  const fence = src.match(fenceRe);
  if (fence) candidates.push(fence[1].trim());
  candidates.push(src);
  for (const c of candidates) {
    try { return JSON.parse(c); } catch {}
    for (let start = 0; start < c.length; start++) {
      const open = c[start];
      if (open !== "[" && open !== "{") continue;
      const close = open === "[" ? "]" : "}";
      let depth = 0, inStr = false;
      for (let i = start; i < c.length; i++) {
        const ch = c[i];
        if (inStr) {
          if (ch === "\\") i++;
          else if (ch === '"') inStr = false;
          continue;
        }
        if (ch === '"') inStr = true;
        else if (ch === open) depth++;
        else if (ch === close) {
          depth--;
          if (depth === 0) {
            try { return JSON.parse(c.slice(start, i + 1)); } catch {}
            break;
          }
        }
      }
    }
  }
  return undefined;
}

export function inferCategory(name, fallback = "General Chat") {
  const n = norm(name);
  if (!n) return fallback;
  if (/\b(ollama|lm studio|lmstudio|llama cpp|local)\b/.test(n)) return "Local";
  if (/\bapi\b|openrouter|credits|\btokens?\b/.test(n)) return "API";
  if (/cursor|copilot|windsurf|replit|x subscription|grok build|codeium|tabnine|devin|bolt|lovable|\bv0\b/.test(n)) return "Coding";
  if (/perplexity|notion|elicit|consensus|research/.test(n)) return "Research";
  if (/chatgpt|openai|claude|anthropic|gemini|google ai|grok|mistral|le chat|\bpoe\b/.test(n)) return "General Chat";
  return fallback;
}

function categoryFromValue(value, name) {
  const v = String(value || "").trim();
  const hit = CATEGORIES.find((c) => norm(c) === norm(v));
  if (hit) return hit;
  return inferCategory(name + " " + v);
}

const PRESET_ALIASES = {
  "github copilot individual": "copilot-pro",
  "github copilot": "copilot-pro",
  "copilot pro": "copilot-pro",
  "copilot": "copilot-pro",
  "cursor pro": "cursor-pro-legacy",
  "cursor": "cursor-pro-legacy",
  "cursor pro legacy": "cursor-pro-legacy",
  "cursor legacy": "cursor-pro-legacy",
  "cursor (legacy)": "cursor-pro-legacy",
  "notion business": "notion-business",
  "notion business w ai": "notion-business",
  "notion ai": "notion-plus",
  "notion plus": "notion-plus",
  "copilot max": "copilot-max",
  "github copilot max": "copilot-max",
  "perplexity max": "perplexity-max",
  "perplexity pro": "perplexity-pro",
  "gemini pro": "google-ai-pro",
  "gemini plus": "google-ai-plus",
  "gemini ultra": "google-ai-ultra",
  "gemini ai pro": "google-ai-pro",
  "google ai plus": "google-ai-plus",
  "google ai ultra": "google-ai-ultra",
  "x grok plus": "x-plus",
  "x grok premium": "x-premium",
  "x grok super": "x-super",
  "x grok ultra": "x-ultra",
  "the x subscription plus": "x-plus",
  "the x subscription premium": "x-premium",
  "the x subscription super": "x-super",
  "the x subscription ultra": "x-ultra",
  "x subscription plus": "x-plus",
  "x subscription premium": "x-premium",
  "x subscription super": "x-super",
  "x subscription ultra": "x-ultra",
  "google ai pro": "google-ai-pro",
  "local ollama": "local-llm",
  "local llm": "local-llm",
  "ollama": "local-llm",
  "lm studio": "local-llm",
  "grok api": "xai-api",
  "grok api usage": "xai-api",
  "x ai api": "xai-api",
  "xai": "xai-api",
  "xai api grok": "xai-api",
  "xai grok api": "xai-api",
};

export function matchPreset(row) {
  if (row.presetId && PRESETS.some((p) => p.id === row.presetId)) {
    return PRESETS.find((p) => p.id === row.presetId);
  }
  const full = norm(displayName(row));
  const toolOnly = norm(row.tool);
  for (const p of PRESETS) {
    if (norm(displayName(p)) === full || norm(displayName(p)) === toolOnly) return p;
  }
  const aliasId = PRESET_ALIASES[full] || PRESET_ALIASES[toolOnly];
  if (aliasId) return PRESETS.find((p) => p.id === aliasId);
  const byTool = PRESETS.filter((p) => norm(p.tool) === toolOnly);
  const plan = norm(row.planTier);
  if (byTool.length === 1 && (!plan || /^(imported|custom|usage)$/.test(plan))) return byTool[0];
  return null;
}

function pick(obj, field) {
  const keys = Object.keys(obj);
  for (const alias of ALIASES[field]) {
    const k = keys.find((key) => headerKey(key) === alias);
    if (k !== undefined && obj[k] != null && obj[k] !== "") return obj[k];
  }
  return undefined;
}

function rowFromObject(obj) {
  const toolValue = pick(obj, "tool") ?? pick(obj, "model");
  if (toolValue == null || String(toolValue).trim() === "") return null;
  const plan = pick(obj, "planTier");
  const monthly = num(pick(obj, "monthlyCost"));
  const annual = num(pick(obj, "annualCost"));
  const yearlyMonthly = num(pick(obj, "yearlyMonthly"));
  const billing = String(pick(obj, "billingCycle") || "Monthly");
  const hours = num(pick(obj, "hoursPerWeek"));
  const category = pick(obj, "category");
  const status = pick(obj, "status");
  const yearly = /^y/i.test(billing) || /^annual/i.test(billing);
  const name = String(toolValue).trim();
  return {
    presetId: pick(obj, "presetId") == null ? undefined : String(pick(obj, "presetId")),
    tool: name.slice(0, 80),
    planTier: plan == null ? "" : String(plan).trim().slice(0, 40),
    monthlyCost: monthly == null ? 0 : Math.max(0, monthly),
    annualCost: yearly && annual != null ? Math.max(0, annual) : null,
    yearlyMonthly: yearlyMonthly == null ? null : Math.max(0, yearlyMonthly),
    billingCycle: yearly ? "Yearly" : "Monthly",
    category: categoryFromValue(category, name + " " + (plan || "")),
    account: String(pick(obj, "account") || "Personal").trim().slice(0, 40) || "Personal",
    accountExplicit: Boolean(String(pick(obj, "account") || "").trim()),
    hoursPerWeek: hours == null ? null : Math.min(80, Math.max(0, hours)),
    quotaReset: pick(obj, "quotaReset"),
    hardCap: pick(obj, "hardCap"),
    active: status ? !/^(off|inactive|cancel+ed|paused)$/i.test(String(status)) : obj.active === undefined ? true : Boolean(obj.active),
  };
}

function detectProvider(headers, rows, idx) {
  const headerText = headers.join(" ");
  if (/openrouter|cost_total|provider_name|generation_id/.test(headerText)) return "OpenRouter";
  if (/anthropic/.test(headerText)) return "Anthropic API";
  if (/\bxai\b|x_ai|x\.ai/.test(headerText)) return "xAI API";
  if (/openai|organization/.test(headerText)) return "OpenAI API";
  const models = idx.model >= 0 ? rows.map((r) => String(r[idx.model] || "").toLowerCase()).join(" ") : "";
  if (/claude/.test(models)) return "Anthropic API";
  if (/gpt|\bo[1-9]\b|openai|dall|whisper|sora/.test(models)) return "OpenAI API";
  if (/gemini/.test(models)) return "Google Gemini API";
  if (/grok/.test(models)) return "xAI API";
  if (/\//.test(models)) return "OpenRouter";
  if (idx.tool >= 0) {
    const tools = rows.map((r) => String(r[idx.tool] || "").toLowerCase()).join(" ");
    if (/anthropic|claude/.test(tools)) return "Anthropic API";
    if (/openai|chatgpt/.test(tools)) return "OpenAI API";
    if (/openrouter/.test(tools)) return "OpenRouter";
    if (/gemini|google/.test(tools)) return "Google Gemini API";
    if (/\bxai\b|x\.ai|grok api/.test(tools)) return "xAI API";
  }
  return "API usage";
}

function dateRange(rows, dateIdx) {
  if (dateIdx < 0) return null;
  const dates = rows
    .map((r) => String(r[dateIdx] || "").trim())
    .filter(Boolean)
    .map((d) => (/^\d{10,13}$/.test(d) ? new Date(Number(d.length === 10 ? d + "000" : d)).toISOString().slice(0, 10) : d.slice(0, 10)))
    .sort();
  if (!dates.length) return null;
  return { from: dates[0], to: dates[dates.length - 1] };
}

export function detectImport(text, options = {}) {
  const warnings = [];
  const src = String(text || "").trim();
  if (!src) return { format: "Empty", rows: [], warnings: ["Nothing to import yet."] };

  const looksJson = /^[[{]/.test(src) || src.includes(FENCE) || /"tools"\s*:/.test(src) || /^[^,\n]*[[{][\s\S]*[\]}][^,\n]*$/.test(src);
  if (looksJson) {
    const parsed = extractJson(src);
    if (parsed !== undefined) {
      let list = null;
      let format = "JSON";
      if (Array.isArray(parsed)) { list = parsed; format = "JSON array"; }
      else if (parsed && Array.isArray(parsed.tools)) {
        list = parsed.tools;
        format = parsed.schema === SNAPSHOT_SCHEMA || LEGACY_SNAPSHOT_SCHEMAS.has(parsed.schema) ? "Passband Labs JSON snapshot" : "JSON object with tools";
      } else if (parsed && typeof parsed === "object" && (parsed.tool || parsed.name)) {
        list = [parsed]; format = "JSON object";
      }
      if (list) {
        const rows = list
          .filter((item) => item && typeof item === "object")
          .map(rowFromObject)
          .filter(Boolean);
        const skipped = list.length - rows.length;
        if (skipped > 0) warnings.push(plural(skipped, "JSON item") + " had no tool name and " + (skipped === 1 ? "was" : "were") + " skipped.");
        if (parsed && !Array.isArray(parsed) && Array.isArray(parsed.tools)) {
          // Snapshots include inactive presets; only active rows change the dashboard.
          const activeRows = rows;
          const off = rows.filter((r) => r.active === false).length;
          if (off) warnings.push(plural(off, "row") + " marked inactive will be turned off.");
          return { format, rows: activeRows, warnings };
        }
        return { format, rows, warnings };
      }
      warnings.push("JSON found, but no list of tools. Expected an array or an object with a tools list.");
      return { format: "Unrecognized JSON", rows: [], warnings };
    }
  }

  const table = parseCsv(src);
  if (table.length < 2) {
    return { format: "Unrecognized", rows: [], warnings: ["Could not read this as CSV or JSON. Paste a header row plus at least one data row, or a JSON snapshot."] };
  }
  const headers = table[0].map(headerKey);
  const body = table.slice(1);
  const idx = {};
  for (const field of Object.keys(ALIASES)) idx[field] = findColumn(headers, field);

  const isQsBackup = headers.includes("plan_tier") && headers.includes("monthly_cost_usd");
  const hasTool = idx.tool >= 0;
  const hasModel = idx.model >= 0;
  const usageLike =
    idx.monthlyCost >= 0 &&
    !isQsBackup &&
    idx.planTier < 0 &&
    ((hasModel && (idx.date >= 0 || body.length > 1 || !hasTool)) || (idx.date >= 0 && hasTool && !headers.includes("category")));

  if (usageLike) {
    const provider = detectProvider(headers, body, idx);
    const range = dateRange(body, idx.date);
    if (range) warnings.push("Usage dates " + range.from + " to " + range.to + ". The summed cost is treated as that period's spend; edit it to a monthly figure if needed.");
    const groupIdx = options.groupByModel ? (hasModel ? idx.model : idx.tool) : -1;
    const buckets = new Map();
    let bad = 0;
    for (const r of body) {
      const cost = num(r[idx.monthlyCost]);
      if (cost == null) { bad++; continue; }
      const key = groupIdx >= 0 ? String(r[groupIdx] || "Unknown").trim() || "Unknown" : provider;
      buckets.set(key, (buckets.get(key) || 0) + cost);
    }
    if (bad) warnings.push(plural(bad, "row") + " had no readable cost and " + (bad === 1 ? "was" : "were") + " skipped.");
    let account = "Personal";
    const acctIdx = headers.includes("workspace") ? headers.indexOf("workspace") : headers.includes("project_name") ? headers.indexOf("project_name") : -1;
    if (acctIdx >= 0 && body.length && body.every((r) => r[acctIdx] === body[0][acctIdx]) && String(body[0][acctIdx] || "").trim()) {
      account = String(body[0][acctIdx]).trim().slice(0, 40);
    }
    const rows = [...buckets.entries()].map(([key, cost]) => ({
      tool: groupIdx >= 0 ? provider + ": " + key : provider,
      planTier: "Usage",
      monthlyCost: round2(cost),
      annualCost: null,
      yearlyMonthly: null,
      billingCycle: "Monthly",
      category: "API",
      account,
      accountExplicit: acctIdx >= 0 && account !== "Personal",
      hoursPerWeek: null,
      active: true,
    }));
    const label =
      provider === "OpenRouter" ? "OpenRouter usage CSV"
        : provider === "Anthropic API" ? "Anthropic Console CSV"
          : provider === "OpenAI API" ? "OpenAI usage CSV"
            : provider === "Google Gemini API" ? "Gemini API usage CSV"
              : provider === "xAI API" ? "xAI API usage CSV"
              : "API usage CSV";
    warnings.push(plural(body.length, "usage row") + " summed into " + plural(rows.length, "API row") + ".");
    return { format: label, rows, warnings };
  }

  if (!hasTool && !hasModel) {
    return { format: "Unrecognized CSV", rows: [], warnings: ["No tool column found. Use headers like tool,cost,category,account."] };
  }

  const rows = [];
  let skipped = 0;
  for (const r of body) {
    const obj = {};
    headers.forEach((h, i) => { if (!(h in obj)) obj[h] = r[i]; });
    const row = rowFromObject(obj);
    if (!row) { skipped++; continue; }
    if (isQsBackup && row.billingCycle === "Yearly") {
      // The export writes the monthly equivalent in Monthly Cost USD and the
      // yearly charge in Annual Cost USD; keep the annual figure authoritative.
      if (row.annualCost == null) row.annualCost = round2(row.monthlyCost * 12);
    }
    rows.push(row);
  }
  if (skipped) warnings.push(plural(skipped, "row") + " had no tool name and " + (skipped === 1 ? "was" : "were") + " skipped.");
  return { format: isQsBackup ? "Passband Labs CSV backup" : "Generic CSV", rows, warnings };
}

function newCustomId() {
  return "custom-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
}

function sameCustom(tool, row) {
  const rowPlan = norm(row.planTier);
  return (
    norm(tool.tool) === norm(row.tool) &&
    (!rowPlan || norm(tool.planTier) === rowPlan) &&
    accountOf(tool) === accountOf(row)
  );
}

function applyRow(tool, row) {
  const next = { ...tool, active: row.active !== false };
  if (row.monthlyCost != null) next.monthlyCost = row.monthlyCost;
  next.billingCycle = row.billingCycle || "Monthly";
  next.annualCost = next.billingCycle === "Yearly" && row.annualCost != null ? row.annualCost : null;
  if (row.yearlyMonthly != null && tool.custom) next.yearlyMonthly = row.yearlyMonthly;
  if (row.category && tool.custom) next.category = row.category;
  if (row.account) next.account = accountOf(row);
  if (row.hoursPerWeek != null) next.hoursPerWeek = row.hoursPerWeek;
  if (tool.custom) {
    if (row.tool) next.tool = row.tool;
    if (row.planTier) next.planTier = row.planTier;
  }
  return normalizeTool(next);
}

function rowToCustom(row, preset) {
  return normalizeTool({
    id: newCustomId(),
    tool: preset ? preset.tool : row.tool,
    planTier: preset ? preset.planTier : row.planTier || "Imported",
    monthlyCost: row.monthlyCost,
    annualCost: row.annualCost,
    yearlyMonthly: preset ? preset.yearlyMonthly : row.yearlyMonthly,
    billingCycle: row.billingCycle,
    category: preset ? preset.category : row.category,
    account: row.account,
    hoursPerWeek: row.hoursPerWeek == null ? (preset ? preset.hoursPerWeek : 4) : row.hoursPerWeek,
    quotaReset: row.quotaReset || (preset ? preset.quotaReset : row.category === "API" ? "Usage-based" : "Monthly"),
    hardCap: row.hardCap || (preset ? preset.hardCap : "No"),
    note: preset ? preset.note : "",
    active: row.active !== false,
    custom: true,
  });
}

function planImport(tools, rows, mode) {
  let next;
  if (mode === "replace") next = createDefaultState().tools;
  else next = tools.map((t) => ({ ...t }));
  const before = new Map(tools.map((t) => [t.id, t]));
  const touched = new Set();
  let added = 0, updated = 0;

  for (const row of rows) {
    const preset = matchPreset(row);
    let index = -1;
    if (preset) {
      const pIdx = next.findIndex((t) => t.id === preset.id);
      if (pIdx >= 0 && !touched.has(preset.id)) {
        const p = next[pIdx];
        // Same preset on a different account becomes a separate custom row,
        // unless the imported row carries no explicit account.
        if (!p.active || accountOf(p) === accountOf(row) || mode === "replace" || !row.accountExplicit) index = pIdx;
      }
    } else {
      index = next.findIndex((t) => t.custom && !touched.has(t.id) && sameCustom(t, row));
    }
    if (index < 0 && row.presetId) {
      index = next.findIndex((t) => t.id === row.presetId && !touched.has(t.id));
    }

    if (index >= 0) {
      const existing = next[index];
      const wasActiveBefore = mode === "replace" ? Boolean(before.get(existing.id)?.active) : existing.active;
      if (wasActiveBefore) updated++; else added++;
      next[index] = applyRow(existing, row);
      touched.add(existing.id);
    } else {
      added++;
      const custom = rowToCustom(row, preset);
      next.push(custom);
      touched.add(custom.id);
    }
  }

  let removed = 0;
  if (mode === "replace") {
    for (const t of tools) {
      if (t.active && !touched.has(t.id)) removed++;
    }
    // Custom tools that were active before but are not in the import disappear.
    removed += tools.filter((t) => t.custom && t.active && !next.some((n) => n.id === t.id)).length;
  }
  return { tools: next, added, updated, removed };
}

export function previewImport(tools, rows, mode = "merge") {
  const plan = planImport(tools, rows, mode);
  return { added: plan.added, updated: plan.updated, removed: plan.removed };
}

export function applyImport(tools, rows, mode = "merge") {
  return planImport(tools, rows, mode).tools;
}

// ---------- v2.2 providers: three rows by how you pay ----------
// All-in-One Suites (chat, coding & agents), Specialized Tools, APIs & Local.
// Cursor (Legacy) stays a known provider so saved or imported Cursor rows keep
// working, but it is hidden from the selector; those rows appear as editable rows.

export const PROVIDER_GROUPS = [
  { id: "suites", label: "All-in-One Suites", hint: "Chat, coding & agents" },
  { id: "specialized", label: "Specialized Tools", hint: "Coding, search & workspace" },
  { id: "api-local", label: "APIs & Local", hint: "Usage-based or $0" },
];

function tierIds(provider) {
  return (provider.tiers || []).concat(provider.legacyTiers || []);
}

export const PROVIDERS = [
  { id: "chatgpt", label: "ChatGPT", group: "suites", suite: true, includesCoding: true, codingNote: "includes Codex", tiers: ["chatgpt-free", "chatgpt-go", "chatgpt-plus", "chatgpt-pro", "chatgpt-business"], legacyTiers: ["chatgpt-pro-200"], defaultTier: "chatgpt-plus", names: ["chatgpt", "openai chatgpt"] },
  { id: "claude", label: "Claude", group: "suites", suite: true, includesCoding: true, codingNote: "includes Claude Code", tiers: ["claude-free", "claude-pro", "claude-max", "claude-ultra", "claude-team"], defaultTier: "claude-pro", names: ["claude", "anthropic claude"] },
  { id: "google-ai", label: "Gemini", group: "suites", suite: true, includesCoding: false, tiers: ["google-ai-plus", "google-ai-pro", "google-ai-ultra"], defaultTier: "google-ai-pro", names: ["gemini", "google ai", "gemini advanced", "google gemini"] },
  { id: "x-subscription", label: "X / Grok", group: "suites", suite: true, includesCoding: true, codingNote: "includes Grok Build", tiers: ["x-free", "x-plus", "x-premium", "x-super", "x-ultra"], defaultTier: "x-premium", names: ["x grok", "the x subscription", "x subscription", "x", "grok", "supergrok", "x premium"] },
  { id: "copilot", label: "GitHub Copilot", group: "specialized", coding: true, tiers: ["copilot-free", "copilot-pro", "copilot-pro-plus", "copilot-max"], defaultTier: "copilot-pro", names: ["github copilot", "copilot"] },
  { id: "windsurf", label: "Windsurf", group: "specialized", coding: true, tiers: ["windsurf-pro"], defaultTier: "windsurf-pro", names: ["windsurf"] },
  { id: "replit", label: "Replit", group: "specialized", coding: true, tiers: ["replit-core"], defaultTier: "replit-core", names: ["replit"] },
  { id: "perplexity", label: "Perplexity", group: "specialized", tiers: ["perplexity-free", "perplexity-pro", "perplexity-max"], defaultTier: "perplexity-pro", names: ["perplexity"] },
  { id: "notion", label: "Notion", group: "specialized", tiers: ["notion-free", "notion-plus", "notion-business"], legacyTiers: ["notion-business-ai"], defaultTier: "notion-plus", names: ["notion business w ai", "notion ai", "notion business", "notion"] },
  { id: "cursor", label: "Cursor (Legacy)", group: "specialized", coding: true, hidden: true, tiers: ["cursor-pro-legacy"], defaultTier: "cursor-pro-legacy", names: ["cursor", "cursor legacy", "cursor pro legacy"] },
  { id: "openai-api", label: "OpenAI API", group: "api-local", tiers: ["openai-api"], defaultTier: "openai-api", names: ["openai api"] },
  { id: "anthropic-api", label: "Anthropic API", group: "api-local", tiers: ["anthropic-api"], defaultTier: "anthropic-api", names: ["anthropic api"] },
  { id: "gemini-api", label: "Gemini API", group: "api-local", tiers: ["gemini-api"], defaultTier: "gemini-api", names: ["gemini api", "google gemini api"] },
  { id: "xai-api", label: "xAI API", group: "api-local", tiers: ["xai-api"], defaultTier: "xai-api", names: ["xai api", "grok api", "x ai api", "xai grok api"] },
  { id: "openrouter", label: "OpenRouter", group: "api-local", tiers: ["openrouter"], defaultTier: "openrouter", names: ["openrouter"] },
  { id: "local-llm", label: "Local LLM", sublabel: "Ollama / LM Studio", group: "api-local", tiers: ["local-llm"], defaultTier: "local-llm", names: ["local llm ollama lm studio", "local llm", "ollama", "lm studio"] },
];

export const VISIBLE_PROVIDERS = PROVIDERS.filter((p) => !p.hidden);

export function presetById(id) {
  return PRESETS.find((p) => p.id === id) || null;
}

// Which provider a row belongs to. Preset rows map by id; imported or custom
// rows map by name so a second account of the same provider still groups.
// Rows added as another account (id "acct-...") carry the preset tier they were
// copied from, which keeps a copied Cursor row mapped to Cursor.
export function providerForTool(tool) {
  if (!tool) return null;
  const byId = PROVIDERS.find((p) => tierIds(p).includes(tool.id));
  if (byId) return byId;
  if (tool.fromPreset) {
    const fromPreset = PROVIDERS.find((p) => tierIds(p).includes(tool.fromPreset));
    if (fromPreset) return fromPreset;
  }
  const name = norm(tool.tool);
  if (!name) return null;
  for (const p of PROVIDERS) {
    if (p.names.includes(name)) return p;
  }
  // "ChatGPT Plus" style names: provider name followed by a tier word.
  for (const p of PROVIDERS) {
    for (const n of p.names) {
      if (name.startsWith(n + " ")) {
        const rest = name.slice(n.length + 1);
        const tierWords = p.tiers.map((id) => norm(presetById(id)?.planTier)).filter(Boolean);
        if (tierWords.some((w) => rest === w || rest.startsWith(w + " ")) || /^(pro|plus|go|max|ultra|super|premium|core|business|free|team)\b/.test(rest)) return p;
      }
    }
  }
  return null;
}

// Which preset tier a row currently represents (for the inline tier select).
export function tierForTool(tool) {
  const provider = providerForTool(tool);
  if (!provider) return null;
  if (provider.tiers.includes(tool.id)) return tool.id;
  const plan = norm(tool.planTier);
  const hit = provider.tiers.find((id) => norm(presetById(id).planTier) === plan);
  if (hit) return hit;
  const cost = Number(tool.monthlyCost);
  return provider.tiers.find((id) => presetById(id).monthlyCost === cost) || null;
}

export function tierLabel(presetId) {
  const p = presetById(presetId);
  if (!p) return "";
  const price = formatMoneySmart(p.monthlyCost);
  if (p.category === "API") return "Usage " + price;
  let tier = p.planTier;
  if (p.id === "chatgpt-pro") tier = "Pro";
  const ranged = p.priceMonthlyMax != null && Number(p.priceMonthlyMax) > Number(p.monthlyCost);
  const priceText = ranged ? price + "–" + formatMoneySmart(p.priceMonthlyMax) : price;
  const yearly =
    p.yearlyMonthly != null && Math.abs(Number(p.yearlyMonthly) - Number(p.monthlyCost)) > 0.001
      ? " (" + formatMoneySmart(p.yearlyMonthly) + "/mo yearly)"
      : p.billingNote === "annual"
        ? " annual"
        : "";
  return tier + " · " + priceText + yearly;
}

export function providerIsActive(tools, providerId) {
  return tools.some((t) => t.active && providerForTool(t)?.id === providerId);
}

export function toggleProvider(tools, providerId) {
  const provider = PROVIDERS.find((p) => p.id === providerId);
  if (!provider) return tools;
  if (providerIsActive(tools, providerId)) {
    return tools
      .filter((t) => !(t.custom && t.active && providerForTool(t)?.id === providerId && String(t.id).startsWith("acct-")))
      .map((t) => (providerForTool(t)?.id === providerId ? { ...t, active: false } : t));
  }
  const base = tools.find((t) => t.id === provider.defaultTier);
  if (base && !base.active) return tools.map((t) => (t.id === provider.defaultTier ? { ...t, active: true } : t));
  return tools;
}

// Switch a row to another tier of the same provider and adopt that tier's list price.
export function changeTier(tools, rowId, targetPresetId) {
  const current = tools.find((t) => t.id === rowId);
  const target = presetById(targetPresetId);
  if (!current || !target) return tools;
  const provider = providerForTool(current);
  if (!provider || !provider.tiers.includes(targetPresetId)) return tools;
  const tierFields = {
    tool: target.tool,
    planTier: target.planTier,
    monthlyCost: target.monthlyCost,
    yearlyMonthly: target.yearlyMonthly,
    annualCost: null,
    category: target.category,
    note: target.note,
    quotaReset: target.quotaReset,
    hardCap: target.hardCap,
  };
  if (current.custom || current.id === targetPresetId) {
    return tools.map((t) => (t.id === rowId ? normalizeTool({ ...t, ...tierFields, active: true }) : t));
  }
  const targetRow = tools.find((t) => t.id === targetPresetId);
  const carry = { account: current.account, hoursPerWeek: current.hoursPerWeek, billingCycle: current.billingCycle };
  if (targetRow && !targetRow.active) {
    return tools.map((t) => {
      if (t.id === current.id) return { ...t, active: false };
      if (t.id === targetPresetId) return normalizeTool({ ...t, ...tierFields, ...carry, active: true });
      return t;
    });
  }
  // Target preset already used by another account: keep this row as an extra instance.
  return tools.map((t) =>
    t.id === rowId ? normalizeTool({ ...t, ...tierFields, id: newAccountId(), custom: true, active: true }) : t,
  );
}

function newAccountId() {
  return "acct-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
}

// Duplicate a row as another account of the same provider/tier.
export function addAnotherAccount(tools, rowId) {
  const src = tools.find((t) => t.id === rowId);
  if (!src) return tools;
  const provider = providerForTool(src);
  const used = new Set(
    tools.filter((t) => t.active && (provider ? providerForTool(t)?.id === provider.id : t.tool === src.tool)).map(accountOf),
  );
  const account = ACCOUNT_SUGGESTIONS.find((a) => !used.has(a)) || "Work / Client";
  const copy = normalizeTool({ ...src, id: newAccountId(), account, active: true, custom: true });
  copy.fromPreset = src.fromPreset || (PROVIDERS.some((p) => p.tiers.includes(src.id)) ? src.id : null);
  const index = tools.findIndex((t) => t.id === rowId);
  const next = [...tools];
  next.splice(index + 1, 0, copy);
  return next;
}
