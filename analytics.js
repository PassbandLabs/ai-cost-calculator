/* Passband Labs — Privacy-First Analytics, Free Event Adapters & UTM Pass-Through (HQ-005 Fix) */
(function (root) {
  var CANONICAL_ORIGIN = "https://passband-labs-ai-cost-calculator.vercel.app";
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var STORAGE_KEY = "passband_utm_v1";

  root.va = root.va || function () {
    (root.vaq = root.vaq || []).push(arguments);
  };

  function getStoredUtms() {
    try {
      var url = new URL(root.location ? root.location.href : CANONICAL_ORIGIN, CANONICAL_ORIGIN);
      var found = {};
      var hasAny = false;
      for (var i = 0; i < UTM_KEYS.length; i++) {
        var k = UTM_KEYS[i];
        var v = url.searchParams.get(k);
        if (v) { found[k] = v; hasAny = true; }
      }
      if (hasAny && root.sessionStorage) {
        root.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(found));
        return found;
      }
      var raw = root.sessionStorage ? root.sessionStorage.getItem(STORAGE_KEY) : null;
      return raw ? JSON.parse(raw) : {};
    } catch (err) {
      return {};
    }
  }

  function decorateGumroadLinks() {
    if (typeof document === "undefined") return;
    var utms = getStoredUtms();
    var slug = (root.location && root.location.pathname ? root.location.pathname : "/").replace(/^\/|\/$/g, "") || "home";
    var links = document.querySelectorAll("a[href*='gumroad.com']");
    for (var i = 0; i < links.length; i++) {
      try {
        var link = links[i];
        var href = link.getAttribute("href") || "";
        if (!href) continue;
        var target = new URL(href, CANONICAL_ORIGIN);
        if (!target.searchParams.has("utm_source")) target.searchParams.set("utm_source", utms.utm_source || "passband_web");
        if (!target.searchParams.has("utm_medium")) target.searchParams.set("utm_medium", utms.utm_medium || "calculator_cta");
        if (!target.searchParams.has("utm_campaign")) target.searchParams.set("utm_campaign", utms.utm_campaign || slug);
        if (utms.utm_content && !target.searchParams.has("utm_content")) target.searchParams.set("utm_content", utms.utm_content);
        link.setAttribute("href", target.toString());
      } catch (err) { /* ignore malformed href */ }
    }
  }

  root.passbandTrack = function (name, data) {
    try {
      var payload = { name: name };
      if (data && typeof data === "object") payload.data = data;
      root.va("event", payload);
      if (root.umami && typeof root.umami.track === "function") root.umami.track(name, data || {});
      if (root.posthog && typeof root.posthog.capture === "function") root.posthog.capture(name, data || {});
      if (root.goatcounter && typeof root.goatcounter.count === "function") {
        root.goatcounter.count({ path: "event/" + name, title: name, event: true });
      }
    } catch (err) {
      /* Analytics must never break a calculation. */
    }
  };

  var toolTimer = 0;
  root.passbandScheduleToolCompleted = function (tool, data) {
    root.clearTimeout(toolTimer);
    toolTimer = root.setTimeout(function () {
      var extra = {};
      if (typeof data === "function") {
        try { extra = data() || {}; } catch (err) { extra = {}; }
      } else if (data && typeof data === "object") {
        extra = data;
      }
      extra.tool = tool;
      root.passbandTrack("tool_completed", extra);
    }, 600);
  };

  function gumroadSlug(href) {
    try {
      var url = new URL(href, root.location ? root.location.href : CANONICAL_ORIGIN + "/");
      var parts = url.pathname.split("/").filter(Boolean);
      return parts.length ? parts[parts.length - 1] : "";
    } catch (err) {
      return "";
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", decorateGumroadLinks);
    } else {
      decorateGumroadLinks();
    }
    document.addEventListener("click", function (event) {
      var node = event.target;
      if (!node || !node.closest) return;
      var link = node.closest("a[href*='gumroad.com']");
      if (!link) return;
      var label = (link.textContent || "").replace(/\s+/g, " ").trim();
      root.passbandTrack("gumroad_cta_click", {
        slug: gumroadSlug(link.getAttribute("href") || ""),
        label: label,
      });
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
