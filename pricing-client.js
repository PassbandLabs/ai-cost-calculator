/* Loads /data/pricing.json. Falls back to the embedded catalog when fetch
   is blocked, which is what happens if a page is opened via file://. */
(function (root) {
  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  root.passbandLoadPricing = function () {
    var fallback = root.PASSBAND_PRICING ? clone(root.PASSBAND_PRICING) : null;
    return fetch("data/pricing.json", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || !Array.isArray(data.providers)) throw new Error("Bad pricing catalog");
        return { source: "network", data: data };
      })
      .catch(function () {
        if (fallback && Array.isArray(fallback.providers)) {
          return { source: "fallback", data: fallback };
        }
        return { source: "missing", data: null };
      });
  };

  root.passbandFindProvider = function (catalog, providerId) {
    if (!catalog || !Array.isArray(catalog.providers)) return null;
    for (var i = 0; i < catalog.providers.length; i++) {
      if (catalog.providers[i].id === providerId) return catalog.providers[i];
    }
    return null;
  };

  root.passbandFindPlan = function (catalog, providerId, planId) {
    var provider = root.passbandFindProvider(catalog, providerId);
    if (!provider || !Array.isArray(provider.plans)) return null;
    for (var i = 0; i < provider.plans.length; i++) {
      if (provider.plans[i].id === planId) return provider.plans[i];
    }
    return null;
  };

  root.passbandPlanPrice = function (plan) {
    if (!plan || plan.price_monthly_usd == null || plan.price_monthly_usd === "") return null;
    var price = Number(plan.price_monthly_usd);
    return Number.isFinite(price) ? price : null;
  };
})(typeof window !== "undefined" ? window : globalThis);
