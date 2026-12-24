/**
 * Passband Labs — Browser-Side AI FinOps Engine (Zero External Dependencies)
 * Runs 100% locally inside the user's browser so billing CSVs & usage logs never leave their device.
 */
(function () {
  const FALLBACK_PRICING = {
    verified_date: '2026-12-24',
    upcoming_catalysts: [
      { id: 'cat-2026-12-31-copilot-fusion', effective_date: '2026-12-31', provider: 'github-copilot', severity: 'medium', type: 'promo_expiration', title: 'GitHub Copilot Fusion 30% discount expires', impact_summary: 'Copilot Fusion usage returns to standard credit burn after Dec 31, 2026.', source: 'https://github.com/features/copilot/plans' },
      { id: 'cat-2026-12-31-openrouter-mistral', effective_date: '2026-12-31', provider: 'openrouter', severity: 'medium', type: 'promo_expiration', title: 'OpenRouter 50% off Mistral 5 Flash & Nano ends', impact_summary: 'Mistral 5 Flash & Nano rates double back to standard pricing after Dec 31, 2026.', source: 'https://openrouter.ai/models' },
      { id: 'cat-2027-01-12-gemini-cache-write', effective_date: '2027-01-12', provider: 'google-gemini', severity: 'high', type: 'price_increase', title: 'Gemini 4 API introduces 1.25x cache write pricing', impact_summary: 'Prompt cache writes on Gemini 4 Carbon, Neon, Helium, and Hydrogen move from 1.0x to 1.25x input rate while cache reads stay 95% off.', source: 'https://ai.google.dev/gemini-api/docs/pricing' },
      { id: 'cat-2027-02-28-openai-ultrafast', effective_date: '2027-02-28', provider: 'openai', severity: 'medium', type: 'promo_expiration', title: 'GPT-6.2 Sol Ultrafast promo ends', impact_summary: 'GPT-6.2 Sol Ultrafast promotional pricing ends Feb 28, 2027.', source: 'https://developers.openai.com/api/docs/pricing' }
    ],
    api_models: [
      { id: 'gpt-6.3-astra', provider: 'openai', provider_name: 'OpenAI API', display_name: 'GPT-6.3 Astra', tier: 'flagship', input_per_1m: 8.0, output_per_1m: 40.0, cached_input_multiplier: 0.05, cache_write_multiplier: 1.0, batch_discount: 0.5, context_window: 1000000, long_context_cliff: { threshold_tokens: 272000, input_multiplier: 2.0, output_multiplier: 1.5 }, recommended_downgrade_id: 'gpt-6.2-sol', verified: true, source: 'https://developers.openai.com/api/docs/pricing' },
      { id: 'gpt-6.2-sol', provider: 'openai', provider_name: 'OpenAI API', display_name: 'GPT-6.2 Sol', tier: 'balanced', input_per_1m: 2.0, output_per_1m: 10.0, cached_input_multiplier: 0.05, cache_write_multiplier: 1.0, batch_discount: 0.5, context_window: 1000000, long_context_cliff: { threshold_tokens: 272000, input_multiplier: 2.0, output_multiplier: 1.5 }, recommended_downgrade_id: 'gpt-6-luna', verified: true, source: 'https://developers.openai.com/api/docs/pricing' },
      { id: 'gpt-6-luna', provider: 'openai', provider_name: 'OpenAI API', display_name: 'GPT-6 Luna', tier: 'economy', input_per_1m: 0.1, output_per_1m: 0.5, cached_input_multiplier: 0.05, cache_write_multiplier: 1.0, batch_discount: 0.5, context_window: 272000, long_context_cliff: null, recommended_downgrade_id: null, verified: true, source: 'https://developers.openai.com/api/docs/pricing' },
      { id: 'gemini-4-carbon', provider: 'google-gemini', provider_name: 'Google Gemini API', display_name: 'Gemini 4 Carbon', tier: 'flagship', input_per_1m: 4.0, output_per_1m: 20.0, cached_input_multiplier: 0.05, cache_write_multiplier: 1.0, scheduled_changes: [{ effective_date: '2027-01-12', field: 'cache_write_multiplier', new_value: 1.25 }], batch_discount: 0.5, context_window: 1000000, long_context_cliff: null, recommended_downgrade_id: 'gemini-4-neon', verified: true, source: 'https://ai.google.dev/gemini-api/docs/pricing' },
      { id: 'gemini-4-neon', provider: 'google-gemini', provider_name: 'Google Gemini API', display_name: 'Gemini 4 Neon', tier: 'balanced', input_per_1m: 3.0, output_per_1m: 15.0, cached_input_multiplier: 0.05, cache_write_multiplier: 1.0, scheduled_changes: [{ effective_date: '2027-01-12', field: 'cache_write_multiplier', new_value: 1.25 }], batch_discount: 0.5, context_window: 1000000, long_context_cliff: null, recommended_downgrade_id: 'gemini-4-helium', verified: true, source: 'https://ai.google.dev/gemini-api/docs/pricing' },
      { id: 'gemini-4-helium', provider: 'google-gemini', provider_name: 'Google Gemini API', display_name: 'Gemini 4 Helium', tier: 'economy', input_per_1m: 1.5, output_per_1m: 7.5, cached_input_multiplier: 0.05, cache_write_multiplier: 1.0, scheduled_changes: [{ effective_date: '2027-01-12', field: 'cache_write_multiplier', new_value: 1.25 }], batch_discount: 0.5, context_window: 1000000, long_context_cliff: null, recommended_downgrade_id: null, verified: true, source: 'https://ai.google.dev/gemini-api/docs/pricing' },
      { id: 'gemini-4-hydrogen', provider: 'google-gemini', provider_name: 'Google Gemini API', display_name: 'Gemini 4 Hydrogen', tier: 'economy', input_per_1m: 1.5, output_per_1m: 7.5, cached_input_multiplier: 0.05, cache_write_multiplier: 1.0, scheduled_changes: [{ effective_date: '2027-01-12', field: 'cache_write_multiplier', new_value: 1.25 }], batch_discount: 0.5, context_window: 1000000, long_context_cliff: null, recommended_downgrade_id: null, verified: true, source: 'https://ai.google.dev/gemini-api/docs/pricing' },
      { id: 'grok-4.7', provider: 'xai', provider_name: 'xAI / Grok', display_name: 'Grok 4.7', tier: 'flagship', input_per_1m: 2.0, output_per_1m: 6.0, cached_input_multiplier: 0.25, cache_write_multiplier: 1.0, batch_discount: 0.5, context_window: 500000, long_context_cliff: null, recommended_downgrade_id: 'mistral-5-flash', verified: true, source: 'https://docs.x.ai/docs/models' },
      { id: 'claude-fable-5.2', provider: 'anthropic', provider_name: 'Anthropic Claude', display_name: 'Claude Fable 5.2', tier: 'flagship', input_per_1m: 8.0, output_per_1m: 40.0, cached_input_multiplier: 0.025, cache_write_multiplier: 1.25, batch_discount: 0.5, context_window: 1000000, long_context_cliff: null, recommended_downgrade_id: 'claude-opus-5.6', verified: true, source: 'https://platform.claude.com/docs/en/about-claude/pricing' },
      { id: 'claude-opus-5.6', provider: 'anthropic', provider_name: 'Anthropic Claude', display_name: 'Claude Opus 5.6', tier: 'flagship', input_per_1m: 4.0, output_per_1m: 20.0, cached_input_multiplier: 0.05, cache_write_multiplier: 1.25, batch_discount: 0.5, context_window: 1000000, long_context_cliff: null, recommended_downgrade_id: 'claude-sonnet-5.6', verified: true, source: 'https://platform.claude.com/docs/en/about-claude/pricing' },
      { id: 'claude-sonnet-5.6', provider: 'anthropic', provider_name: 'Anthropic Claude', display_name: 'Claude Sonnet 5.6', tier: 'balanced', input_per_1m: 2.0, output_per_1m: 10.0, cached_input_multiplier: 0.05, cache_write_multiplier: 1.25, batch_discount: 0.5, context_window: 1000000, long_context_cliff: null, recommended_downgrade_id: 'claude-haiku-5.5', verified: true, source: 'https://platform.claude.com/docs/en/about-claude/pricing' },
      { id: 'claude-opus-5.5', provider: 'anthropic', provider_name: 'Anthropic Claude', display_name: 'Claude Opus 5.5', tier: 'flagship', input_per_1m: 4.0, output_per_1m: 20.0, cached_input_multiplier: 0.05, cache_write_multiplier: 1.25, batch_discount: 0.5, context_window: 1000000, long_context_cliff: null, recommended_downgrade_id: 'claude-sonnet-5.5', verified: true, source: 'https://platform.claude.com/docs/en/about-claude/pricing' },
      { id: 'claude-sonnet-5.5', provider: 'anthropic', provider_name: 'Anthropic Claude', display_name: 'Claude Sonnet 5.5', tier: 'balanced', input_per_1m: 2.0, output_per_1m: 10.0, cached_input_multiplier: 0.05, cache_write_multiplier: 1.25, batch_discount: 0.5, context_window: 1000000, long_context_cliff: null, recommended_downgrade_id: 'claude-haiku-5.5', verified: true, source: 'https://platform.claude.com/docs/en/about-claude/pricing' },
      { id: 'claude-haiku-5.5', provider: 'anthropic', provider_name: 'Anthropic Claude', display_name: 'Claude Haiku 5.5 (<=100K)', tier: 'economy', input_per_1m: 0.1, output_per_1m: 0.5, cached_input_multiplier: 0.1, cache_write_multiplier: 1.25, batch_discount: 0.5, context_window: 200000, long_context_cliff: null, recommended_downgrade_id: null, verified: true, source: 'https://platform.claude.com/docs/en/about-claude/pricing' },
      { id: 'claude-haiku-5.5-long', provider: 'anthropic', provider_name: 'Anthropic Claude', display_name: 'Claude Haiku 5.5 (>100K)', tier: 'economy', input_per_1m: 0.5, output_per_1m: 2.5, cached_input_multiplier: 0.1, cache_write_multiplier: 1.25, batch_discount: 0.5, context_window: 200000, long_context_cliff: null, recommended_downgrade_id: null, verified: true, source: 'https://platform.claude.com/docs/en/about-claude/pricing' },
      { id: 'mistral-5-flash', provider: 'openrouter', provider_name: 'OpenRouter', display_name: 'Mistral 5 Flash (OpenRouter)', tier: 'economy', input_per_1m: 0.084, output_per_1m: 0.24, cached_input_multiplier: 1.0, cache_write_multiplier: 1.0, batch_discount: 0.0, context_window: 1000000, long_context_cliff: null, recommended_downgrade_id: null, verified: true, source: 'https://openrouter.ai/models' },
      { id: 'intellect-4', provider: 'openrouter', provider_name: 'OpenRouter', display_name: 'INTELLECT-4 (OpenRouter)', tier: 'economy', input_per_1m: 0.1, output_per_1m: 0.4, cached_input_multiplier: 1.0, cache_write_multiplier: 1.0, batch_discount: 0.0, context_window: 1000000, long_context_cliff: null, recommended_downgrade_id: null, verified: true, source: 'https://openrouter.ai/models' }
    ],
    subscriptions: []
  };

  async function loadPricing() {
    try {
      const resp = await fetch('./data/passband-finops-pricing.json', { cache: 'no-cache' });
      if (resp.ok) return await resp.json();
    } catch (_) {
      // Fallback for file:// inspection
    }
    return FALLBACK_PRICING;
  }

  function parseCsvLine(line) {
    const out = [];
    let cur = '';
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) {
        if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') q = false;
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ',') { out.push(cur.trim()); cur = ''; }
      else cur += c;
    }
    out.push(cur.trim());
    return out;
  }

  function normalizeModelId(raw) {
    const s = String(raw || '').toLowerCase().trim().replace(/^[^/]+\//, '');
    if (s.includes('astra') || s.includes('6.3')) return 'gpt-6.3-astra';
    if (s.includes('sol') || s.includes('6.2')) return 'gpt-6.2-sol';
    if (s.includes('luna') || s === 'gpt-6') return 'gpt-6-luna';
    if (s.includes('carbon')) return 'gemini-4-carbon';
    if (s.includes('neon')) return 'gemini-4-neon';
    if (s.includes('helium')) return 'gemini-4-helium';
    if (s.includes('hydrogen')) return 'gemini-4-hydrogen';
    if (s.includes('grok')) return 'grok-4.7';
    if (s.includes('fable')) return 'claude-fable-5.2';
    if (s.includes('opus') && s.includes('5.6')) return 'claude-opus-5.6';
    if (s.includes('opus')) return 'claude-opus-5.5';
    if (s.includes('sonnet') && s.includes('5.6')) return 'claude-sonnet-5.6';
    if (s.includes('sonnet')) return 'claude-sonnet-5.5';
    if (s.includes('haiku')) return 'claude-haiku-5.5';
    if (s.includes('mistral')) return 'mistral-5-flash';
    if (s.includes('intellect')) return 'intellect-4';
    return s;
  }

  function toNum(v, fb) {
    if (v === undefined || v === null || v === '') return fb;
    const n = Number(String(v).replace(/[$,_\s]/g, ''));
    return Number.isFinite(n) ? n : fb;
  }

  function toBool(v) {
    if (typeof v === 'boolean') return v;
    const s = String(v || '').toLowerCase().trim();
    return s === 'true' || s === 'yes' || s === '1' || s === 'async' || s === 'batch';
  }

  function pick(obj, keys) {
    for (let i = 0; i < keys.length; i++) {
      if (obj[keys[i]] !== undefined && obj[keys[i]] !== '') return obj[keys[i]];
    }
    return undefined;
  }

  function parseUsageData(text) {
    const t = String(text || '').trim();
    if (!t) return [];
    let rawRows = [];
    if (t.startsWith('[') || t.startsWith('{')) {
      const p = JSON.parse(t);
      rawRows = Array.isArray(p) ? p : p.data || p.records || p.usage || [p];
    } else {
      const lines = t.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) return [];
      const headers = parseCsvLine(lines[0]);
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        if (cols.every((c) => !c)) continue;
        const obj = {};
        headers.forEach((h, idx) => { obj[h] = cols[idx] !== undefined ? cols[idx] : ''; });
        rawRows.push(obj);
      }
    }

    return rawRows.map((row, idx) => {
      const lo = {};
      Object.keys(row).forEach((k) => { lo[k.toLowerCase().trim().replace(/[^a-z0-9_]/g, '_')] = row[k]; });
      const rawModel = pick(lo, ['model', 'model_id', 'model_name', 'snapshot_id']);
      const endpoint = String(pick(lo, ['endpoint', 'workload', 'feature', 'operation', 'project', 'api_key_name', 'tag']) || ('workload-' + (idx + 1)));
      const requests = Math.max(1, toNum(pick(lo, ['requests', 'num_model_requests', 'request_count', 'calls']), 1));
      const inputTokens = toNum(pick(lo, ['input_tokens', 'n_context_tokens_total', 'prompt_tokens', 'total_input_tokens', 'uncached_input_tokens']), 0);
      const cachedTokens = toNum(pick(lo, ['cached_input_tokens', 'n_cached_context_tokens_total', 'cache_read_input_tokens', 'cached_tokens']), 0);
      const cacheWriteTokens = toNum(pick(lo, ['cache_write_tokens', 'cache_creation_input_tokens', 'cache_writes']), 0);
      const outputTokens = toNum(pick(lo, ['output_tokens', 'n_generated_tokens_total', 'completion_tokens', 'total_output_tokens']), 0);
      const effInput = Math.max(inputTokens + (lo.uncached_input_tokens ? cachedTokens : 0), cachedTokens + cacheWriteTokens);
      const avgCtx = toNum(pick(lo, ['avg_context_tokens', 'context_tokens', 'avg_prompt_tokens']), Math.round(effInput / requests));
      const asyncHint = toBool(pick(lo, ['is_async_batchable', 'async', 'batchable'])) || /(nightly|batch|eval|bulk|offline|summariz|extract|audit|backfill|tag|pipeline|review)/i.test(endpoint);
      return {
        raw_model: String(rawModel || 'unknown'),
        model: normalizeModelId(rawModel),
        endpoint: endpoint,
        requests: requests,
        input_tokens: effInput,
        cached_input_tokens: Math.min(cachedTokens, effInput),
        cache_write_tokens: cacheWriteTokens,
        output_tokens: outputTokens,
        avg_context_tokens: avgCtx,
        is_async_batchable: asyncHint
      };
    });
  }

  function effectiveCacheWriteMult(model, asOfDate) {
    let mult = model.cache_write_multiplier != null ? model.cache_write_multiplier : 1.0;
    if (Array.isArray(model.scheduled_changes) && asOfDate) {
      model.scheduled_changes.forEach((sc) => {
        if (sc.field === 'cache_write_multiplier' && asOfDate >= sc.effective_date) mult = sc.new_value;
      });
    }
    return mult;
  }

  function computeRecordCost(rec, model, opts) {
    const o = opts || {};
    const asOfDate = o.asOfDate || '2026-12-22';
    let inMult = 1.0, outMult = 1.0, hitCliff = false;
    if (!o.stripLongCliff && model.long_context_cliff && rec.avg_context_tokens > model.long_context_cliff.threshold_tokens) {
      hitCliff = true;
      inMult = model.long_context_cliff.input_multiplier;
      outMult = model.long_context_cliff.output_multiplier;
    }
    const batchFactor = o.useBatch && model.batch_discount ? (1 - model.batch_discount) : 1.0;
    const cachedMult = model.cached_input_multiplier != null ? model.cached_input_multiplier : 1.0;
    const cwMult = effectiveCacheWriteMult(model, asOfDate);

    const cRead = Math.min(rec.cached_input_tokens || 0, rec.input_tokens || 0);
    const rem = Math.max(0, (rec.input_tokens || 0) - cRead);
    const cWrite = Math.min(rec.cache_write_tokens || 0, rem);
    const stdIn = Math.max(0, rem - cWrite);

    const pIn = model.input_per_1m * inMult * batchFactor;
    const pOut = model.output_per_1m * outMult * batchFactor;

    const total = (stdIn / 1e6) * pIn + (cWrite / 1e6) * pIn * cwMult + (cRead / 1e6) * pIn * cachedMult + ((rec.output_tokens || 0) / 1e6) * pOut;
    return { total_usd: total, hit_long_cliff: hitCliff, cache_write_multiplier_used: cwMult };
  }

  function auditUsage(records, pricing, options) {
    const opts = options || {};
    const asOfDate = opts.asOfDate || '2026-12-22';
    const targetCache = opts.targetCacheHitRate != null ? opts.targetCacheHitRate : 0.65;
    const routeShare = opts.routingShare != null ? opts.routingShare : 0.7;

    const map = {};
    (pricing.api_models || []).forEach((m) => { map[m.id] = m; });

    let currentTotal = 0, postJan12Total = 0, combinedOpt = 0;
    let cliffSave = 0, batchSave = 0, cacheSave = 0, routeSave = 0;
    const byProvider = {}, findings = [], rows = [], unknown = new Set();

    records.forEach((rec) => {
      const m = map[rec.model];
      if (!m) { unknown.add(rec.raw_model); return; }
      const base = computeRecordCost(rec, m, { asOfDate });
      const post12 = computeRecordCost(rec, m, { asOfDate: '2027-01-12' });
      currentTotal += base.total_usd;
      postJan12Total += post12.total_usd;
      byProvider[m.provider] = (byProvider[m.provider] || 0) + base.total_usd;

      if (base.hit_long_cliff) {
        const nc = computeRecordCost(rec, m, { asOfDate, stripLongCliff: true });
        const s = Math.max(0, base.total_usd - nc.total_usd);
        cliffSave += s;
        findings.push({ lever: 'Long-Context Cliff', severity: 'high', endpoint: rec.endpoint, model: m.display_name, monthly_savings_usd: s, detail: 'Avg context ' + rec.avg_context_tokens.toLocaleString() + ' exceeds 272K (2x in / 1.5x out). Trim or RAG below 272K.' });
      }
      if (rec.is_async_batchable && m.batch_discount > 0) {
        const b = computeRecordCost(rec, m, { asOfDate, useBatch: true });
        const s = Math.max(0, base.total_usd - b.total_usd);
        batchSave += s;
        findings.push({ lever: 'Batch / Flex API', severity: s >= 100 ? 'high' : 'medium', endpoint: rec.endpoint, model: m.display_name, monthly_savings_usd: s, detail: 'Async workload qualifies for ' + Math.round(m.batch_discount * 100) + '% Batch/Flex discount.' });
      }
      const curHit = rec.input_tokens > 0 ? rec.cached_input_tokens / rec.input_tokens : 0;
      if (m.cached_input_multiplier < 0.5 && rec.avg_context_tokens >= 4000 && curHit < targetCache - 0.1) {
        const evalDate = m.provider === 'google-gemini' ? '2027-01-12' : asOfDate;
        const simRec = Object.assign({}, rec, { cached_input_tokens: Math.round(rec.input_tokens * targetCache), cache_write_tokens: Math.max(rec.cache_write_tokens || 0, Math.round(rec.input_tokens * 0.15)) });
        const wc = computeRecordCost(simRec, m, { asOfDate: evalDate });
        const be = computeRecordCost(rec, m, { asOfDate: evalDate });
        const s = Math.max(0, be.total_usd - wc.total_usd);
        if (s > 1) {
          cacheSave += s;
          findings.push({ lever: 'Prompt Caching', severity: s >= 100 ? 'high' : 'medium', endpoint: rec.endpoint, model: m.display_name, monthly_savings_usd: s, detail: 'Raise cache hit rate from ' + Math.round(curHit * 100) + '% to ' + Math.round(targetCache * 100) + '% (modeled at ' + wc.cache_write_multiplier_used + 'x write rate).' });
        }
      }
      if (m.tier === 'flagship' && m.recommended_downgrade_id && rec.avg_context_tokens <= 20000 && map[m.recommended_downgrade_id]) {
        const alt = map[m.recommended_downgrade_id];
        const ac = computeRecordCost(rec, alt, { asOfDate });
        const s = Math.max(0, (base.total_usd - ac.total_usd) * routeShare);
        if (s > 1) {
          routeSave += s;
          findings.push({ lever: 'Model Routing', severity: s >= 100 ? 'high' : 'medium', endpoint: rec.endpoint, model: m.display_name + ' -> ' + alt.display_name, monthly_savings_usd: s, detail: 'Route ' + Math.round(routeShare * 100) + '% of short-context (' + rec.avg_context_tokens.toLocaleString() + ' tok) calls to ' + alt.display_name + '.' });
        }
      }

      // Combined realistic (sequential, no double counting)
      const optRec = Object.assign({}, rec);
      if (m.cached_input_multiplier < 0.5 && rec.avg_context_tokens >= 4000 && curHit < targetCache - 0.1) {
        optRec.cached_input_tokens = Math.round(rec.input_tokens * targetCache);
        optRec.cache_write_tokens = Math.max(rec.cache_write_tokens || 0, Math.round(rec.input_tokens * 0.15));
      }
      const evalDate = m.provider === 'google-gemini' ? '2027-01-12' : asOfDate;
      let seqCost;
      if (m.tier === 'flagship' && m.recommended_downgrade_id && rec.avg_context_tokens <= 20000 && map[m.recommended_downgrade_id]) {
        const alt = map[m.recommended_downgrade_id];
        const c1 = computeRecordCost(optRec, m, { asOfDate: evalDate, useBatch: rec.is_async_batchable, stripLongCliff: base.hit_long_cliff }).total_usd;
        const c2 = computeRecordCost(optRec, alt, { asOfDate: alt.provider === 'google-gemini' ? '2027-01-12' : asOfDate, useBatch: rec.is_async_batchable, stripLongCliff: base.hit_long_cliff }).total_usd;
        seqCost = c1 * (1 - routeShare) + c2 * routeShare;
      } else {
        seqCost = computeRecordCost(optRec, m, { asOfDate: evalDate, useBatch: rec.is_async_batchable, stripLongCliff: base.hit_long_cliff }).total_usd;
      }
      const finalOpt = Math.min(base.total_usd, seqCost);
      combinedOpt += finalOpt;

      rows.push({
        endpoint: rec.endpoint,
        model: m.display_name,
        requests: rec.requests,
        avg_context_tokens: rec.avg_context_tokens,
        hit_long_cliff: base.hit_long_cliff,
        current_usd: base.total_usd,
        optimized_usd: finalOpt,
        savings_usd: Math.max(0, base.total_usd - finalOpt)
      });
    });

    const arbitrage = [];
    if ((byProvider.anthropic || 0) >= 100) {
      const tier = byProvider.anthropic >= 200 ? 'Claude Ultra ($200/mo)' : 'Claude Max ($100/mo)';
      const credit = byProvider.anthropic >= 200 ? 200 : 100;
      arbitrage.push({ plan: tier, detail: 'Anthropic API spend ($' + byProvider.anthropic.toFixed(2) + ') exceeds $' + credit + '. ' + tier + ' includes $' + credit + '/mo API credits — effectively a $0 marginal founder/dev seat.' });
    }

    findings.sort((a, b) => b.monthly_savings_usd - a.monthly_savings_usd);
    const saveUsd = Math.max(0, currentTotal - combinedOpt);

    return {
      records_analyzed: rows.length,
      unknown_models: Array.from(unknown),
      summary: {
        current_spend_usd: currentTotal,
        post_jan12_2027_spend_usd: postJan12Total,
        jan12_shock_usd: Math.max(0, postJan12Total - currentTotal),
        optimized_spend_usd: combinedOpt,
        savings_usd: saveUsd,
        savings_pct: currentTotal > 0 ? (saveUsd / currentTotal) * 100 : 0,
        annualized_savings_usd: saveUsd * 12
      },
      levers: {
        long_context_cliff_usd: cliffSave,
        batch_api_usd: batchSave,
        prompt_caching_usd: cacheSave,
        model_routing_usd: routeSave
      },
      arbitrage: arbitrage,
      top_findings: findings,
      rows: rows
    };
  }

  function simulateGeminiCache(params, pricing) {
    const m = (pricing.api_models || []).find((x) => x.id === params.model) || FALLBACK_PRICING.api_models[3];
    const w = Number(params.writes || 0);
    const k = Number(params.readsPerWrite || 0);
    const r = w * k;
    const pIn = m.input_per_1m;
    const readMult = m.cached_input_multiplier != null ? m.cached_input_multiplier : 0.05;
    const pre = w * pIn * 1.0 + r * pIn * readMult;
    const post = w * pIn * 1.25 + r * pIn * readMult;
    const uncached = params.prewarm ? r * pIn : (w + r) * pIn;
    return {
      model: m.display_name,
      pIn: pIn,
      writesM: w,
      readsM: r,
      reuse: k,
      preUsd: pre,
      postUsd: post,
      uncachedUsd: uncached,
      deltaUsd: post - pre,
      deltaPct: pre > 0 ? ((post - pre) / pre) * 100 : 0,
      netSaveVsUncached: uncached - post,
      profitable: (uncached - post) > 0,
      breakEvenInline: 0.25 / (1 - readMult),
      breakEvenPrewarm: 1.25 / (1 - readMult)
    };
  }

  function fmtUsd(n) {
    return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  window.PassbandEngine = {
    loadPricing: loadPricing,
    parseUsageData: parseUsageData,
    auditUsage: auditUsage,
    simulateGeminiCache: simulateGeminiCache,
    fmtUsd: fmtUsd
  };
})();
