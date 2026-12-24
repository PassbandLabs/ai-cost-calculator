/**
 * Passband Labs — Upgraded Privacy-First Analytics & UTM Pass-Through (HQ-005 Fix)
 *
 * Fixes:
 * 1. Replaces legacy/third-party host base with https://passband-labs-ai-cost-calculator.vercel.app
 * 2. Captures UTM parameters (utm_source, utm_medium, utm_campaign, utm_content) and forwards
 *    them cleanly onto every outbound Gumroad / checkout CTA link.
 * 3. Supports FREE custom event backends (Umami, GoatCounter, PostHog free tier) in addition
 *    to Vercel Analytics, eliminating the Vercel Pro 402 blind spot.
 */
(function () {
  const CANONICAL_ORIGIN = 'https://passband-labs-ai-cost-calculator.vercel.app';
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const STORAGE_KEY = 'passband_utm_v1';

  function getStoredUtms() {
    try {
      const url = new URL(window.location.href, CANONICAL_ORIGIN);
      const found = {};
      let hasAny = false;
      UTM_KEYS.forEach((k) => {
        const val = url.searchParams.get(k);
        if (val) {
          found[k] = val;
          hasAny = true;
        }
      });
      if (hasAny) {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(found));
        return found;
      }
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function decorateOutboundLinks() {
    const utms = getStoredUtms();
    const pageSlug = (window.location.pathname || '/').replace(/^\/|\/$/g, '') || 'home';
    const links = document.querySelectorAll('a[href*="gumroad.com"], a[data-passband-cta]');

    links.forEach((link) => {
      try {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('#')) return;
        const target = new URL(href, CANONICAL_ORIGIN);

        if (!target.searchParams.has('utm_source')) {
          target.searchParams.set('utm_source', utms.utm_source || 'passband_web');
        }
        if (!target.searchParams.has('utm_medium')) {
          target.searchParams.set('utm_medium', utms.utm_medium || 'tool_cta');
        }
        if (!target.searchParams.has('utm_campaign')) {
          target.searchParams.set('utm_campaign', utms.utm_campaign || pageSlug);
        }
        if (utms.utm_content && !target.searchParams.has('utm_content')) {
          target.searchParams.set('utm_content', utms.utm_content);
        }

        link.setAttribute('href', target.toString());

        if (!link.dataset.pbBound) {
          link.dataset.pbBound = '1';
          link.addEventListener('click', function () {
            trackEvent('gumroad_cta_click', {
              slug: pageSlug,
              cta: link.dataset.passbandCta || target.pathname,
              utm_source: target.searchParams.get('utm_source') || 'direct',
            });
          });
        }
      } catch (_) {
        // Leave non-standard hrefs untouched
      }
    });
  }

  function trackEvent(eventName, props) {
    const payload = Object.assign(
      {
        path: window.location.pathname || '/',
        ts: new Date().toISOString(),
      },
      props || {}
    );

    try {
      // 1. Vercel Analytics (pageviews free; custom events if Pro)
      if (typeof window.va === 'function') {
        window.va('event', { name: eventName, data: payload });
      }
      // 2. Umami Cloud (free tier supports full custom events)
      if (window.umami && typeof window.umami.track === 'function') {
        window.umami.track(eventName, payload);
      }
      // 3. PostHog (free tier 1M events/mo)
      if (window.posthog && typeof window.posthog.capture === 'function') {
        window.posthog.capture(eventName, payload);
      }
      // 4. GoatCounter (free tier virtual event count)
      if (window.goatcounter && typeof window.goatcounter.count === 'function') {
        window.goatcounter.count({
          path: 'event/' + eventName + '/' + (payload.cta || payload.slug || 'tool'),
          title: eventName,
          event: true,
        });
      }
    } catch (_) {
      // Never block UI on telemetry
    }
  }

  window.PassbandAnalytics = {
    CANONICAL_ORIGIN: CANONICAL_ORIGIN,
    trackEvent: trackEvent,
    decorateOutboundLinks: decorateOutboundLinks,
    getStoredUtms: getStoredUtms,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', decorateOutboundLinks);
  } else {
    decorateOutboundLinks();
  }
})();
