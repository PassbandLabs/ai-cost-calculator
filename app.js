// Passband Labs - AI Subscription & Agent Cost Calculator UI
import {
  ALL_ACCOUNTS,
  LEGACY_STORAGE_KEYS,
  PROVIDERS,
  VISIBLE_PROVIDERS,
  PROVIDER_GROUPS,
  STORAGE_KEY,
  accountOf,
  addAnotherAccount,
  applyImport,
  buildAuditPrompt,
  buildCsv,
  buildSnapshot,
  changeTier,
  createDefaultState,
  detectImport,
  displayName,
  formatHours,
  formatMoney,
  formatMoneySmart,
  formatRate,
  listAccounts,
  loadExampleStack,
  loadPricing,
  matchPreset,
  normalizeTool,
  presetById,
  rebasePresetPrices,
  previewImport,
  providerForTool,
  providerIsActive,
  restoreState,
  summarize,
  tierForTool,
  tierLabel,
  toggleProvider,
} from "./calc.js";

const picker = document.querySelector("#provider-picker");
const activeList = document.querySelector("#active-list");
const activeHead = document.querySelector("#active-head");
const activeCount = document.querySelector("#active-count");
const emptyActive = document.querySelector("#empty-active");
const customForm = document.querySelector("#custom-form");
const importBody = document.querySelector("#import-body");
const resetButton = document.querySelector("#reset-stack");
const overlapBox = document.querySelector("#overlap-box");
const verdictRow = document.querySelector("#verdict-row");
const actionStatus = document.querySelector("#action-status");
const importStatus = document.querySelector("#import-status");
const filterBar = document.querySelector("#account-filters");
const breakdownBox = document.querySelector("#account-breakdown");
const typeSplit = document.querySelector("#type-split");
const pasteBox = document.querySelector("#import-paste");
const previewArea = document.querySelector("#import-preview-area");
const dropZone = document.querySelector("#drop-zone");
const fileInput = document.querySelector("#file-input");
const groupByModel = document.querySelector("#group-by-model");

let state = loadState();
let pendingImport = null;

function scheduleToolCompleted() {
  if (typeof window.passbandScheduleToolCompleted !== "function") return;
  window.passbandScheduleToolCompleted("full-stack", () => {
    const summary = summarize(state.tools, currentFilter());
    if (!summary.activeCount) return null;
    return {
      monthly: summary.monthlyTotal.toFixed(2),
      tools: String(summary.activeCount),
    };
  });
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return restoreState(JSON.parse(raw));
    for (const key of LEGACY_STORAGE_KEYS) {
      const legacy = localStorage.getItem(key);
      if (legacy) return restoreState(JSON.parse(legacy));
    }
    return createDefaultState();
  } catch {
    return createDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable: the calculator still works for this visit */
  }
}

function setStatus(message) {
  actionStatus.textContent = message;
}

function setImportStatus(message) {
  importStatus.textContent = message;
}

function moneyInputValue(value) {
  return String(Number(value) || 0);
}

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("'", "&#39;");
}

function currentFilter() {
  const accounts = listAccounts(state.tools);
  if (state.filter !== ALL_ACCOUNTS && !accounts.includes(state.filter)) return ALL_ACCOUNTS;
  return state.filter || ALL_ACCOUNTS;
}

function badgeClass(verdict) {
  if (verdict === "Keep") return "keep";
  if (verdict === "Cut") return "cut";
  return "review";
}

function shortVerdict(verdict) {
  return verdict === "Review / Downgrade" ? "Review" : verdict;
}

// ---------- provider chips ----------

function renderPicker() {
  picker.innerHTML = PROVIDER_GROUPS.map((group) => {
    const chips = VISIBLE_PROVIDERS.filter((p) => p.group === group.id)
      .map((p) => {
        const on = providerIsActive(state.tools, p.id);
        return (
          '<button type="button" class="chip' + (on ? " is-on" : "") + '" data-provider="' + escapeAttr(p.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
          '<span class="chip-check" aria-hidden="true">' + (on ? "✓" : "+") + "</span>" +
          "<span>" + escapeHtml(p.label) + "</span></button>"
        );
      })
      .join("");
    return (
      '<div class="chip-group" role="group" aria-label="' + escapeAttr(group.label + ": " + group.hint) + '">' +
      '<span class="chip-group-head"><span class="chip-group-label mono">' + escapeHtml(group.label) + "</span>" +
      '<span class="chip-group-hint">' + escapeHtml(group.hint) + "</span></span>" +
      '<div class="chip-row">' + chips + "</div></div>"
    );
  }).join("");
}

function refreshChips() {
  for (const chip of picker.querySelectorAll("[data-provider]")) {
    const on = providerIsActive(state.tools, chip.dataset.provider);
    chip.classList.toggle("is-on", on);
    chip.setAttribute("aria-pressed", on ? "true" : "false");
    chip.querySelector(".chip-check").textContent = on ? "✓" : "+";
  }
}

// ---------- active rows ----------

function tierSelectHtml(tool) {
  const provider = providerForTool(tool);
  if (provider && provider.tiers.length > 1) {
    const current = tierForTool(tool);
    const options = provider.tiers
      .map((id) => '<option value="' + id + '"' + (id === current ? " selected" : "") + ">" + escapeHtml(tierLabel(id)) + "</option>")
      .join("");
    const fallback = current ? "" : '<option value="" selected>' + escapeHtml(tool.planTier || "Custom") + "</option>";
    return '<select class="row-tier" data-tier aria-label="' + escapeAttr(provider.label) + ' tier">' + fallback + options + "</select>";
  }
  if (provider) {
    const preset = presetById(provider.tiers[0]);
    const label = preset.category === "API" ? "Usage" : provider.sublabel ? provider.sublabel : preset.planTier;
    return '<span class="row-tier-static tier-pill">' + escapeHtml(label) + "</span>";
  }
  return tool.planTier && tool.planTier !== "Custom"
    ? '<span class="row-tier-static">' + escapeHtml(tool.planTier) + "</span>"
    : "";
}

function rowName(tool) {
  const provider = providerForTool(tool);
  return provider ? provider.label : tool.tool;
}

function renderActive() {
  const rows = summarize(state.tools, ALL_ACCOUNTS).rows;
  const multiAccount = listAccounts(state.tools).length > 1;
  emptyActive.hidden = rows.length > 0;
  activeHead.hidden = rows.length === 0;
  resetButton.hidden = rows.length === 0 && !state.tools.some((t) => t.custom);
  activeCount.textContent = rows.length ? String(rows.length) : "";

  activeList.innerHTML = rows
    .map((tool) => {
      const yearly = tool.billingCycle === "Yearly";
      const priceValue = yearly
        ? tool.annualCost != null
          ? moneyInputValue(tool.annualCost)
          : ((tool.yearlyMonthly != null ? tool.yearlyMonthly : tool.monthlyCost) * 12).toFixed(2)
        : moneyInputValue(tool.monthlyCost);
      const provider = providerForTool(tool);
      const dup = provider
        ? '<button type="button" class="text-button row-dup" data-dup="' + escapeAttr(tool.id) + '">+ Another account</button>'
        : "";
      const equiv = yearly
        ? '<span class="row-equiv mono">' + formatMoney(tool.effectiveMonthly, 2) + "/mo</span>"
        : "";
      return (
        '<article class="stack-row" data-id="' + escapeAttr(tool.id) + '">' +
        '<div class="row-id">' +
        '<span class="row-name">' + escapeHtml(rowName(tool)) + "</span>" +
        tierSelectHtml(tool) +
        "</div>" +
        '<div class="row-price">' +
        '<div class="cycle-toggle" role="group" aria-label="Billing cycle">' +
        '<button type="button" data-cycle="Monthly" aria-pressed="' + (!yearly ? "true" : "false") + '">Monthly</button>' +
        '<button type="button" data-cycle="Yearly" aria-pressed="' + (yearly ? "true" : "false") + '">Yearly</button>' +
        "</div>" +
        '<label class="price-field"><span class="sr-label">' + (yearly ? "Yearly price" : "Monthly price") + '</span><span class="price-prefix" aria-hidden="true">$</span>' +
        '<input type="number" min="0" step="0.01" inputmode="decimal" data-field="' + (yearly ? "annualCost" : "monthlyCost") + '" value="' + priceValue + '" aria-label="' + escapeAttr(rowName(tool)) + (yearly ? " yearly price" : " monthly price") + '" /></label>' +
        equiv +
        "</div>" +
        '<label class="row-hours"><span class="field-label">Hrs saved/wk</span>' +
        '<span class="hours-pair"><input type="range" min="0" max="80" step="0.5" data-field="hoursPerWeek" value="' + tool.hoursPerWeek + '" aria-label="' + escapeAttr(rowName(tool)) + ' hours saved per week slider" />' +
        '<input type="number" min="0" max="80" step="0.5" inputmode="decimal" data-field="hoursPerWeek" value="' + tool.hoursPerWeek + '" aria-label="' + escapeAttr(rowName(tool)) + ' hours saved per week" /></span></label>' +
        '<label class="row-account"><span class="field-label">Account</span>' +
        '<input type="text" maxlength="40" list="account-suggestions" data-field="account" value="' + escapeAttr(tool.account) + '" /></label>' +
        '<div class="row-end">' +
        '<span class="row-rate mono" title="Cost per hour saved">' + rateText(tool) + "</span>" +
        '<span class="badge ' + badgeClass(tool.verdict) + '" title="' + escapeAttr(tool.verdict) + '">' + escapeHtml(shortVerdict(tool.verdict)) + "</span>" +
        '<button type="button" class="row-remove" data-remove="' + escapeAttr(tool.id) + '" aria-label="Remove ' + escapeAttr(displayName(tool)) + '">×</button>' +
        "</div>" +
        (dup ? '<div class="row-extra">' + dup + "</div>" : "") +
        "</article>"
      );
    })
    .join("");
  activeList.dataset.multi = multiAccount ? "1" : "0";
}

function rateText(tool) {
  if (tool.costPerHour == null) return "";
  if (!Number.isFinite(tool.costPerHour)) return "no hrs saved";
  return formatRate(tool.costPerHour);
}

// ---------- summary ----------

function renderFilters() {
  const accounts = listAccounts(state.tools);
  if (accounts.length < 2) {
    filterBar.hidden = true;
    filterBar.innerHTML = "";
    return;
  }
  filterBar.hidden = false;
  const filter = currentFilter();
  filterBar.innerHTML = [ALL_ACCOUNTS, ...accounts]
    .map(
      (name) =>
        '<button type="button" class="filter-pill" data-filter="' + escapeAttr(name) + '" aria-pressed="' + (name === filter ? "true" : "false") + '">' + escapeHtml(name) + "</button>",
    )
    .join("");
}

function renderSummary(summary) {
  document.querySelector("#stat-monthly").textContent = formatMoneySmart(summary.monthlyTotal);
  document.querySelector("#stat-annual").textContent = formatMoneySmart(summary.annualTotal);
  document.querySelector("#stat-hours").textContent = formatHours(summary.hoursSavedMonth);
  document.querySelector("#stat-rate").textContent =
    summary.effectiveCostPerHour == null ? "—" : formatRate(summary.effectiveCostPerHour);

  if (summary.activeCount === 0) {
    typeSplit.hidden = true;
  } else {
    typeSplit.hidden = false;
    typeSplit.textContent =
      "Subscriptions " + formatMoney(summary.byType.subscriptions, 2) +
      " · API " + formatMoney(summary.byType.api, 2) +
      " · Local " + formatMoney(summary.byType.local, 2);
  }

  const multiAccount = listAccounts(state.tools).length > 1;
  const notes = [
    ...summary.bundleNotes.map((n) => ({ account: n.account, text: n.text })),
    ...summary.displayOverlaps.map((group) => ({
      account: group.account,
      text:
        group.category + ": " + group.tools.map((tool) => displayName(tool)).join(", ") +
        ". Keeping " + group.keepLabel + " could save " + formatMoney(group.monthlySavings, 2) + "/mo.",
    })),
  ];
  if (notes.length === 0) {
    overlapBox.hidden = true;
    overlapBox.innerHTML = "";
  } else {
    overlapBox.hidden = false;
    overlapBox.innerHTML =
      "<h3>" + (notes.length === 1 ? "Possible overlap" : "Possible overlaps") + "</h3><ul>" +
      notes
        .map(
          (n) =>
            "<li>" +
            (multiAccount ? '<span class="mono account-tag">' + escapeHtml(n.account) + "</span> " : "") +
            escapeHtml(n.text) +
            "</li>",
        )
        .join("") +
      "</ul>";
  }

  if (currentFilter() === ALL_ACCOUNTS && multiAccount) {
    breakdownBox.hidden = false;
    breakdownBox.innerHTML =
      '<h3>By account</h3><div class="table-scroll"><table class="data-table"><thead><tr><th scope="col">Account</th><th scope="col" class="num">Tools</th><th scope="col" class="num">Monthly</th><th scope="col" class="num">Annual</th></tr></thead><tbody>' +
      summary.accounts
        .map(
          (a) =>
            '<tr><th scope="row">' + escapeHtml(a.account) + '</th><td class="num">' + a.tools + '</td><td class="num">' + formatMoney(a.monthly, 2) + '</td><td class="num">' + formatMoney(a.annual, 2) + "</td></tr>",
        )
        .join("") +
      "</tbody></table></div>";
  } else {
    breakdownBox.hidden = true;
    breakdownBox.innerHTML = "";
  }

  if (summary.activeCount === 0) {
    verdictRow.hidden = true;
  } else {
    verdictRow.hidden = false;
    document.querySelector("#count-keep").textContent = "Keep " + summary.verdictCounts.Keep;
    document.querySelector("#count-review").textContent = "Review " + summary.verdictCounts["Review / Downgrade"];
    document.querySelector("#count-cut").textContent = "Cut " + summary.verdictCounts.Cut;
  }
}

function priceFieldFor(row) {
  return row.billingCycle === "Yearly" ? "annualCost" : "monthlyCost";
}

function priceValueFor(row) {
  if (row.billingCycle !== "Yearly") return moneyInputValue(row.monthlyCost);
  if (row.annualCost != null) return moneyInputValue(row.annualCost);
  return ((row.yearlyMonthly != null ? row.yearlyMonthly : row.monthlyCost) * 12).toFixed(2);
}

function refreshDerived() {
  state.filter = currentFilter();
  const summary = summarize(state.tools, state.filter);
  refreshChips();
  renderFilters();
  renderSummary(summary);
  const allRows = summarize(state.tools, ALL_ACCOUNTS).rows;
  for (const card of activeList.querySelectorAll("[data-id]")) {
    const row = allRows.find((r) => r.id === card.dataset.id);
    if (!row) continue;
    const badge = card.querySelector(".badge");
    if (badge) {
      badge.className = "badge " + badgeClass(row.verdict);
      badge.textContent = shortVerdict(row.verdict);
      badge.title = row.verdict;
    }
    const rate = card.querySelector(".row-rate");
    if (rate) rate.textContent = rateText(row);
    const equiv = card.querySelector(".row-equiv");
    if (equiv) equiv.textContent = formatMoney(row.effectiveMonthly, 2) + "/mo";
    const price = card.querySelector('[data-field="monthlyCost"], [data-field="annualCost"]');
    if (price && document.activeElement !== price) price.value = priceValueFor(row);
    for (const hours of card.querySelectorAll('[data-field="hoursPerWeek"]')) {
      if (document.activeElement !== hours) hours.value = String(row.hoursPerWeek);
    }
  }
  saveState();
}

function render() {
  state.filter = currentFilter();
  const summary = summarize(state.tools, state.filter);
  renderPicker();
  renderActive();
  renderFilters();
  renderSummary(summary);
  saveState();
}

function updateTool(id, field, value) {
  state = {
    ...state,
    tools: state.tools.map((tool) => {
      if (tool.id !== id) return tool;
      const patch = { [field]: value };
      if (field === "annualCost" && String(value).trim() === "") patch.annualCost = null;
      if (field === "account" && String(value).trim() === "") patch.account = "Personal";
      return normalizeTool({ ...tool, ...patch });
    }),
  };
  refreshDerived();
  scheduleToolCompleted();
}

function removeTool(id) {
  const tool = state.tools.find((item) => item.id === id);
  if (!tool) return;
  if (tool.custom) {
    state = { ...state, tools: state.tools.filter((item) => item.id !== id) };
  } else {
    state = { ...state, tools: state.tools.map((item) => (item.id === id ? { ...item, active: false } : item)) };
  }
  render();
  scheduleToolCompleted();
}

// ---------- events: stack ----------

picker.addEventListener("click", (event) => {
  const chip = event.target.closest("[data-provider]");
  if (!chip) return;
  const id = chip.dataset.provider;
  state = { ...state, tools: toggleProvider(state.tools, id) };
  render();
  scheduleToolCompleted();
  const again = picker.querySelector('[data-provider="' + CSS.escape(id) + '"]');
  if (again) again.focus();
});

activeList.addEventListener("click", (event) => {
  const remove = event.target.closest("[data-remove]");
  if (remove) {
    removeTool(remove.dataset.remove);
    return;
  }
  const dup = event.target.closest("[data-dup]");
  if (dup) {
    state = { ...state, tools: addAnotherAccount(state.tools, dup.dataset.dup) };
    render();
    scheduleToolCompleted();
    setStatus("Added another account. Set its account name and tier.");
    return;
  }
  const cycle = event.target.closest("[data-cycle]");
  if (cycle) {
    const card = cycle.closest("[data-id]");
    const tool = state.tools.find((t) => t.id === card.dataset.id);
    if (!tool || tool.billingCycle === cycle.dataset.cycle) return;
    state = {
      ...state,
      tools: state.tools.map((t) => (t.id === tool.id ? normalizeTool({ ...t, billingCycle: cycle.dataset.cycle, annualCost: null }) : t)),
    };
    render();
    scheduleToolCompleted();
  }
});

activeList.addEventListener("input", (event) => {
  const field = event.target.dataset.field;
  const card = event.target.closest("[data-id]");
  if (!field || !card) return;
  if (field === "account") return; // commit on change so typing isn't interrupted
  updateTool(card.dataset.id, field, event.target.value);
});

activeList.addEventListener("change", (event) => {
  const card = event.target.closest("[data-id]");
  if (!card) return;
  if (event.target.matches("[data-tier]")) {
    if (!event.target.value) return;
    state = { ...state, tools: changeTier(state.tools, card.dataset.id, event.target.value) };
    render();
    scheduleToolCompleted();
    return;
  }
  if (event.target.dataset.field === "account") {
    updateTool(card.dataset.id, "account", event.target.value);
    render();
  }
});

filterBar.addEventListener("click", (event) => {
  const pill = event.target.closest("[data-filter]");
  if (!pill) return;
  state = { ...state, filter: pill.dataset.filter };
  render();
  const again = filterBar.querySelector('[data-filter="' + CSS.escape(pill.dataset.filter) + '"]');
  if (again) again.focus();
});

function setDisclosure(button, panel, open) {
  panel.hidden = !open;
  button.setAttribute("aria-expanded", open ? "true" : "false");
}

document.querySelector("#toggle-custom").addEventListener("click", (event) => {
  const open = customForm.hidden;
  setDisclosure(event.currentTarget, customForm, open);
  if (open) document.querySelector("#custom-tool").focus();
});

document.querySelector("#toggle-import").addEventListener("click", (event) => {
  setDisclosure(event.currentTarget, importBody, importBody.hidden);
});

customForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(customForm);
  const name = String(data.get("tool") || "").trim();
  if (!name) return;
  const account = String(data.get("account") || "").trim() || "Personal";
  const preset = matchPreset({ tool: name, planTier: data.get("planTier") || "" });
  let message;
  if (preset && !state.tools.find((t) => t.id === preset.id)?.active) {
    state = {
      ...state,
      tools: state.tools.map((t) =>
        t.id === preset.id
          ? normalizeTool({ ...t, monthlyCost: data.get("monthlyCost"), hoursPerWeek: data.get("hoursPerWeek"), account, active: true })
          : t,
      ),
    };
    message = displayName(preset) + " added.";
  } else {
    const category = data.get("category");
    const tool = normalizeTool({
      id: "custom-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
      tool: name,
      planTier: data.get("planTier") || "Custom",
      monthlyCost: data.get("monthlyCost"),
      category,
      hoursPerWeek: data.get("hoursPerWeek"),
      billingCycle: "Monthly",
      quotaReset: category === "API" ? "Usage-based" : "Monthly",
      hardCap: category === "Local" ? "N/A" : "No",
      account,
      active: true,
      custom: true,
    });
    state = { ...state, tools: [...state.tools, tool] };
    message = displayName(tool) + " added.";
  }
  customForm.reset();
  document.querySelector("#custom-hours").value = "4";
  render();
  scheduleToolCompleted();
  setStatus(message);
});

document.querySelector("#load-example").addEventListener("click", () => {
  state = { ...state, tools: loadExampleStack(state.tools) };
  render();
  scheduleToolCompleted();
  setStatus("Example stack loaded.");
});

resetButton.addEventListener("click", () => {
  state = createDefaultState();
  render();
  setStatus("Stack cleared.");
});

// ---------- dashboard actions ----------

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    area.remove();
    return ok;
  }
}

function download(text, filename, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.querySelector("#copy-audit").addEventListener("click", async () => {
  const ok = await copyText(buildAuditPrompt(state.tools));
  setStatus(ok ? "AI audit prompt copied." : "Copy failed. Select and copy manually.");
});

document.querySelector("#export-csv").addEventListener("click", () => {
  download(buildCsv(state.tools, currentFilter()), "passband-labs-ai-spend.csv", "text/csv;charset=utf-8");
  setStatus("Notion CSV downloaded.");
});

document.querySelector("#export-json").addEventListener("click", () => {
  download(JSON.stringify(buildSnapshot(state.tools, currentFilter()), null, 2) + "\n", "passband-labs-ai-cost-snapshot.json", "application/json");
  setStatus("JSON snapshot downloaded.");
});

// ---------- import ----------

function importMode() {
  return document.querySelector('input[name="import-mode"]:checked')?.value || "merge";
}

function renderPreview() {
  if (!pendingImport) {
    previewArea.hidden = true;
    return;
  }
  const { result } = pendingImport;
  const mode = importMode();
  const counts = previewImport(state.tools, result.rows, mode);
  previewArea.hidden = false;
  document.querySelector("#import-meta").textContent =
    result.format + " · " + result.rows.length + " row" + (result.rows.length === 1 ? "" : "s") +
    " · " + counts.added + " to add · " + counts.updated + " to update" +
    (mode === "replace" ? " · " + counts.removed + " to turn off or remove" : "");
  const table = document.querySelector("#preview-table");
  table.innerHTML =
    '<thead><tr><th scope="col">Tool</th><th scope="col">Account</th><th scope="col">Category</th><th scope="col">Billing</th><th scope="col" class="num">Monthly</th><th scope="col">Match</th></tr></thead><tbody>' +
    result.rows
      .slice(0, 50)
      .map((row) => {
        const preset = matchPreset(row);
        const monthly = row.billingCycle === "Yearly" && row.annualCost != null ? row.annualCost / 12 : row.billingCycle === "Yearly" && preset?.yearlyMonthly != null ? preset.yearlyMonthly : row.monthlyCost;
        return (
          '<tr><th scope="row">' + escapeHtml((row.tool + " " + (row.planTier && row.planTier !== "Usage" ? row.planTier : "")).trim()) + "</th>" +
          "<td>" + escapeHtml(accountOf(row)) + "</td>" +
          "<td>" + escapeHtml(preset ? preset.category : row.category) + "</td>" +
          "<td>" + escapeHtml(row.billingCycle) + "</td>" +
          '<td class="num">' + formatMoney(monthly, 2) + "</td>" +
          "<td>" + (preset ? "Preset: " + escapeHtml(displayName(preset)) : "Custom") + "</td></tr>"
        );
      })
      .join("") +
    "</tbody>";
  const warn = document.querySelector("#import-warnings");
  const extra = result.rows.length > 50 ? ["Showing the first 50 rows; all " + result.rows.length + " will be applied."] : [];
  warn.innerHTML = [...result.warnings, ...extra].map((w) => "<li>" + escapeHtml(w) + "</li>").join("");
}

function previewText(text, label) {
  const result = detectImport(text, { groupByModel: groupByModel.checked });
  if (!result.rows.length) {
    pendingImport = null;
    renderPreview();
    setImportStatus(result.warnings[0] || "No rows found.");
    return;
  }
  pendingImport = { result };
  renderPreview();
  setImportStatus((label ? label + ": " : "") + "Preview ready. Check the rows, then apply.");
}

document.querySelector("#preview-import").addEventListener("click", () => previewText(pasteBox.value));

for (const radio of document.querySelectorAll('input[name="import-mode"]')) {
  radio.addEventListener("change", renderPreview);
}
groupByModel.addEventListener("change", () => {
  if (pendingImport && pasteBox.value.trim()) previewText(pasteBox.value);
});

document.querySelector("#apply-import").addEventListener("click", () => {
  if (!pendingImport) return;
  const mode = importMode();
  const counts = previewImport(state.tools, pendingImport.result.rows, mode);
  state = { ...state, tools: applyImport(state.tools, pendingImport.result.rows, mode) };
  pendingImport = null;
  renderPreview();
  render();
  scheduleToolCompleted();
  setImportStatus("Import applied (" + mode + "): " + counts.added + " added, " + counts.updated + " updated.");
});

document.querySelector("#cancel-import").addEventListener("click", () => {
  pendingImport = null;
  renderPreview();
  setImportStatus("Import cancelled.");
});

function openImport() {
  setDisclosure(document.querySelector("#toggle-import"), importBody, true);
}

function readFile(file) {
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    setImportStatus("That file is over 5 MB. Export a smaller date range and try again.");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    pasteBox.value = String(reader.result || "");
    previewText(pasteBox.value, file.name);
  };
  reader.onerror = () => setImportStatus("Could not read that file.");
  reader.readAsText(file);
}

fileInput.addEventListener("change", () => {
  readFile(fileInput.files && fileInput.files[0]);
  fileInput.value = "";
});

for (const type of ["dragenter", "dragover"]) {
  dropZone.addEventListener(type, (event) => {
    event.preventDefault();
    dropZone.classList.add("is-dragover");
  });
  // Dropping a file anywhere on the stack panel opens the import drawer.
  document.querySelector("#stack").addEventListener(type, (event) => {
    if (event.dataTransfer && [...event.dataTransfer.types].includes("Files")) {
      event.preventDefault();
      if (type === "dragenter") openImport();
    }
  });
}
for (const type of ["dragleave", "drop"]) {
  dropZone.addEventListener(type, (event) => {
    event.preventDefault();
    dropZone.classList.remove("is-dragover");
  });
}
dropZone.addEventListener("drop", (event) => {
  const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
  readFile(file);
});
document.querySelector("#stack").addEventListener("drop", (event) => {
  if (dropZone.contains(event.target)) return;
  const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
  if (!file) return;
  event.preventDefault();
  openImport();
  readFile(file);
});

render();

loadPricing().then((result) => {
  if (!result || !result.before) return;
  state = { ...state, tools: rebasePresetPrices(state.tools, result.before) };
  render();
});
