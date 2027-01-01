export const ORIGIN = "https://passband-labs-ai-cost-calculator.vercel.app";
export const CALCULATOR_URL = ORIGIN + "/";
export const AUDIT_URL = "https://passbandlabs.gumroad.com/l/flxtah";
export const TRACKER_URL = "https://github.com/PassbandLabs/ai-pricing-and-limits";

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function jsonLd(data) {
  return JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
}

const THEME_BOOT =
  "<script>(function(){try{var t=localStorage.getItem('pb_theme');if(t!=='light'&&t!=='dark'){t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches)?'light':'dark';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>";

export function layout({
  title,
  description,
  canonicalPath,
  jsonLdBlocks,
  body,
  activeNav = "pricing",
}) {
  const canonical = ORIGIN + canonicalPath;
  const ld = (jsonLdBlocks || [])
    .map((block) => `  <script type="application/ld+json">\n${jsonLd(block)}\n  </script>`)
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <link rel="canonical" href="${escapeHtml(canonical)}" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Passband Labs" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(canonical)}" />
  <meta property="og:image" content="${ORIGIN}/assets/og/og-home.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${ORIGIN}/assets/og/og-home.png" />
  ${THEME_BOOT}
  <link rel="stylesheet" href="/assets/style.css" />
  <link rel="stylesheet" href="/assets/seo-pages.css" />
${ld}
  <script>
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  </script>
  <script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
  <header class="site-header">
    <div class="container nav-inner">
      <a class="brand" href="/">
        <span class="brand-mark">PB</span>
        <span>Passband Labs</span>
      </a>
      <nav class="nav-links" aria-label="Primary">
        <a href="/">Full Stack</a>
        <a href="/audit.html">Usage CSV Auditor</a>
        <a href="/gemini-cache-impact.html">Jan 12 Gemini Cache</a>
        <a href="/pricing/"${activeNav === "pricing" ? ' class="active"' : ""}>Pricing Guides</a>
        <a href="/pricing-feed.html">Verified Rate Cards</a>
        <a href="/api-vs-subscription.html">API vs Sub</a>
        <button type="button" class="theme-toggle" data-theme-toggle aria-pressed="true" aria-label="Switch color theme">
          <span data-theme-icon aria-hidden="true">☀</span>
          <span data-theme-label>Light</span>
        </button>
      </nav>
    </div>
  </header>
  <main class="container seo-main">
${body}
  </main>
  <footer class="site-footer">
    <div class="container footer-inner">
      <div><strong>Passband Labs</strong> · Rates computed at build time from <a href="${TRACKER_URL}">ai-pricing-and-limits</a>.</div>
      <div><a href="/">AI Cost Calculator</a> · <a href="/pricing/">Pricing guides</a> · <a href="${AUDIT_URL}" data-passband-cta="team_audit">$79 Team AI Spend Audit</a></div>
    </div>
  </footer>
  <script src="/assets/analytics.js"></script>
  <script src="/assets/theme.js"></script>
</body>
</html>
`;
}

export function table(headers, rows) {
  const head = headers.map((h) => `<th>${h}</th>`).join("");
  const body = rows
    .map((row) => {
      const cells = row.map((cell) => `<td>${cell}</td>`).join("");
      return `<tr>${cells}</tr>`;
    })
    .join("\n            ");
  return `<div class="table-wrap">
          <table>
            <thead><tr>${head}</tr></thead>
            <tbody>
            ${body}
            </tbody>
          </table>
        </div>`;
}

export function relatedLinks(links) {
  if (!links.length) return "";
  const items = links
    .map((link) => `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`)
    .join("\n          ");
  return `<section class="card">
        <h2>Related pricing guides</h2>
        <ul class="seo-related">
          ${items}
        </ul>
      </section>`;
}

export function conversionBlock({ calculatorHref, calculatorLabel }) {
  return `<section class="cta-strip">
        <div>
          <h3 style="margin:0 0 6px;">Next steps and cost guardrails</h3>
          <p class="muted" style="margin:0; max-width:640px; font-size:0.92rem;">
            Model your exact input/output mix in the free calculator, then lock the result into CI with the Team AI Spend Audit.
          </p>
        </div>
        <div class="btn-row">
          <a class="btn btn-primary" href="/">Free AI Cost Calculator</a>
          <a class="btn" href="${escapeHtml(calculatorHref)}">${escapeHtml(calculatorLabel)}</a>
          <a class="btn btn-accent" data-passband-cta="team_audit" href="${AUDIT_URL}">$79 Team AI Spend Audit</a>
          <a class="btn" href="${TRACKER_URL}">Pricing tracker repo</a>
        </div>
      </section>`;
}

export function faqJsonLd(canonicalPath, faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
    url: ORIGIN + canonicalPath,
  };
}

export function articleJsonLd({ title, description, canonicalPath, dateModified }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url: ORIGIN + canonicalPath,
    dateModified,
    author: { "@type": "Organization", name: "Passband Labs" },
    publisher: { "@type": "Organization", name: "Passband Labs" },
    mainEntityOfPage: ORIGIN + canonicalPath,
  };
}

export function offerJsonLd({ name, description, canonicalPath, price, unitText }) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    url: ORIGIN + canonicalPath,
    brand: { "@type": "Brand", name: "Passband Labs" },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: String(price),
      url: ORIGIN + canonicalPath,
      description: unitText,
    },
  };
}
