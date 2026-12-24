/* Passband Labs — Vercel Web Analytics queue and calculator events. */
(function (root) {
  root.va = root.va || function () {
    (root.vaq = root.vaq || []).push(arguments);
  };

  root.passbandTrack = function (name, data) {
    try {
      var payload = { name: name };
      if (data && typeof data === "object") payload.data = data;
      root.va("event", payload);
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
        try {
          extra = data() || {};
        } catch (err) {
          extra = {};
        }
      } else if (data && typeof data === "object") {
        extra = data;
      }
      extra.tool = tool;
      root.passbandTrack("tool_completed", extra);
    }, 600);
  };

  function gumroadSlug(href) {
    try {
      var url = new URL(href, root.location ? root.location.href : "https://passband-labs-ai-cost-calculator.vercel.app/");
      var parts = url.pathname.split("/").filter(Boolean);
      return parts.length ? parts[parts.length - 1] : "";
    } catch (err) {
      return "";
    }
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
})(typeof window !== "undefined" ? window : globalThis);
