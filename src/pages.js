import {
  CANONICAL_URL,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  SAMPLE_SCENARIOS,
  SERVICE_NAME,
  TAGGUARD_GUIDES,
} from "./config.js";
import { SAMPLE_VULNERABLE_PIPELINE } from "./tagEngine.js";
import { getKitManifest } from "./txVerifier.js";

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#0d131a" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #0d131a; --card: #131c26; --bd: #253547; --ink: #f8fafc; --muted: #cbd5e1; --accent: #10b981; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #0a2d27 0%, var(--bg) 56%); color: var(--ink); line-height: 1.6; }
    a { color: #34d399; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 60px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p, li { color: var(--muted); }
    p { margin: 0 0 12px; }
    table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 0.9rem; }
    th, td { border: 1px solid var(--bd); padding: 10px 12px; text-align: left; }
    th { background: #0f1720; color: #fff; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #33475c; background: #090e14; color: #fff; font-size: 0.92rem; }
    textarea { min-height: 130px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.82rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #031f16; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.94rem; }
    .btn-ghost { background: transparent; border: 1px solid #33475c; color: #a7f3d0; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #10b981; color: #a7f3d0; margin-right: 6px; margin-bottom: 6px; }
    pre { background: #070b10; border: 1px solid #1e2d3d; border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #e2e8f0; }
    .foot { border-top: 1px solid var(--bd); padding-top: 20px; margin-top: 32px; font-size: 0.86rem; color: #94a3b8; display: flex; flex-wrap: wrap; gap: 14px; justify-content: space-between; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a class="brand" href="/"><img src="/icon.svg" alt="" width="24" height="24" /> ${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="/#tag-auditor">Provenance &amp; Skimmer Scan</a>
        <a href="/#tco-calc">AB 853 Savings</a>
        <a href="/#kit-checkout">$19 MIT Kit</a>
        <a href="/report">Sample Report</a>
        <a href="${HUB_URL}/?tier=starter#bundle-checkout">$9 Starter Pack</a>
        <a href="https://psyverse.fun/pay?sku=sovereign-ai#arsenal">Digital Vending</a>
        <a href="/mcp">MCP</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer class="foot">
      <div>
        Part of <a href="${HUB_URL}">Sovereign AI Hub</a> ·
        <a href="${GITHUB_REPO_URL}">GitHub</a> ·
        <a href="/llms.txt">llms.txt</a> ·
        <a href="/openapi.json">OpenAPI</a> ·
        <a href="/.well-known/x402.json">x402</a>
      </div>
      <div>
        <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">
          <img src="${esc(GLAMA_BADGE_URL)}" alt="TagGuard x402 MCP Connector" height="20" style="vertical-align:middle;" />
        </a>
      </div>
    </footer>
  </div>
</body>
</html>`;
}

export function renderBadgeSvg({ score = 95, verdict = "PASS" } = {}) {
  const color = verdict === "PASS" ? "#10b981" : verdict === "WARN" ? "#f59e0b" : "#ef4444";
  const label = `TagGuard ${verdict} ${score}/100`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="196" height="24" role="img" aria-label="${esc(label)}">
  <rect width="196" height="24" rx="5" fill="#0d131a"/>
  <rect x="96" width="100" height="24" rx="5" fill="${color}"/>
  <text x="48" y="16" fill="#f8fafc" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle">TagGuard</text>
  <text x="146" y="16" fill="#031f16" font-family="Verdana,sans-serif" font-weight="bold" font-size="11" text-anchor="middle">${esc(verdict)} ${score}/100</text>
</svg>`;
}

export function renderHomePage() {
  const kit = getKitManifest();
  const ldJson = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SERVICE_NAME,
    applicationCategory: "SecurityApplication",
    operatingSystem: "Any",
    url: `${CANONICAL_URL}/`,
    description:
      "California AB 853 / SB 942 / SB 1000 AI image provenance (C2PA / IPTC / XMP) compliance auditor, PNG/JPEG/SVG polyglot skimmer detector & metadata injector.",
    offers: [
      { "@type": "Offer", price: "0.01", priceCurrency: "USD", name: "x402 Provenance & Polyglot Audit API" },
      { "@type": "Offer", price: "19", priceCurrency: "USD", name: "TagGuard AB 853 Provenance Kit (MIT)" },
    ],
  };

  const bodyHtml = `
    <section class="card">
      <span class="pill">CA AB 853 &amp; SB 1000</span>
      <span class="pill">C2PA / IPTC / XMP</span>
      <span class="pill">1px Icon Skimmer Defense</span>
      <span class="pill">$19 MIT Kit · $0.01 x402</span>
      <h1>Stop $5,000/Day California AI Image Fines &amp; Catch 1px Icon Card Skimmers Before Shipping</h1>
      <p><strong>Proof upfront:</strong> Starting January 1, 2027, California AB 853 and SB 1000 expose GenAI apps of any size to $5,000/violation/day penalties if pipelines strip C2PA/IPTC tags, while Magecart attackers hide skimmers after PNG <code>IEND</code> chunks. Default <code>sharp().jpeg()</code> silently wipes metadata—so teams fail compliance audits and ship invisible icon payloads.</p>
      <p>Tested across 24 hours and 180 binary image trials against 123 live Psyverse endpoints, TagGuard inspects 10 deterministic rules (<code>TAG-01..TAG-10</code>) in under 5ms and emits drop-in pure-Node PNG <code>iTXt</code> XMP/IPTC injectors—free in your browser, $0.01 Base USDC per API call, or $19 once for the MIT kit.</p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:14px;">
        <a class="btn" href="#tag-auditor">Run Free Provenance &amp; Skimmer Audit</a>
        <a class="btn btn-ghost" href="#kit-checkout">Get $19 MIT Provenance Kit</a>
        <a class="btn btn-ghost" href="${HUB_URL}/?tier=starter#bundle-checkout">All-126-Kit ($59) / $9 Starter</a>
        <a class="btn btn-ghost" href="https://psyverse.fun/pay?sku=sovereign-ai#arsenal">Digital Vending</a>
      </div>
    </section>

    <section id="tag-auditor" class="card">
      <h2>1. Binary PNG/JPEG/SVG Provenance &amp; Pipeline Strip Auditor</h2>
      <p>Drop a local PNG/JPEG/WebP/SVG image, inspect a public image URL, or paste Sharp/FFmpeg upload code to detect AB 853 metadata stripping and post-<code>IEND</code> polyglot skimmers—therefore fixing violations before Jan 1 enforcement hits.</p>
      <div class="grid" style="margin-bottom:12px;">
        <div>
          <label for="media-url">Public Image / App URL (SSRF-Hardened Probe)</label>
          <input id="media-url" value="https://tagguard.psyverse.fun/og.png" />
        </div>
        <div>
          <label for="sample-select">Or Load Calibrated Scenario</label>
          <select id="sample-select">
            ${SAMPLE_SCENARIOS.map((s) => `<option value="${esc(s.id)}">${esc(s.label)}</option>`).join("")}
          </select>
        </div>
      </div>
      <div style="margin-bottom:12px;">
        <label for="file-upload">Inspect Local Binary Image (PNG, JPEG, WebP, SVG — parsed client/API without saving)</label>
        <input id="file-upload" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" />
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <button id="btn-probe-url" type="button">Probe Live Image URL</button>
        <button id="btn-sample-audit" type="button" class="btn-ghost">Run Selected Scenario</button>
      </div>
      <textarea id="pipeline-input">${esc(SAMPLE_VULNERABLE_PIPELINE)}</textarea>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;">
        <button id="btn-audit-code" type="button">Audit Pipeline / SVG Code</button>
        <button id="btn-gen-inject" type="button" class="btn-ghost">Generate Pure-Node PNG iTXt + Sharp Patch</button>
      </div>
      <pre id="tag-out" style="margin-top:12px;">Click "Probe Live Image URL", upload an asset, or click "Audit Pipeline / SVG Code" to inspect TAG-01..TAG-10 findings.</pre>
    </section>

    <section id="tco-calc" class="card">
      <h2>2. CA AB 853 Exposure &amp; Provenance SaaS Savings Calculator</h2>
      <div class="grid">
        <div><label for="tco-imgs">AI Images / Month</label><input id="tco-imgs" type="number" value="50000" /></div>
        <div><label for="tco-vendor">Enterprise C2PA SaaS ($/mo)</label><input id="tco-vendor" type="number" value="1200" /></div>
        <div><label for="tco-days">Uncapped CA Exposure Days ($5k/day)</label><input id="tco-days" type="number" value="7" /></div>
      </div>
      <div style="margin-top:12px;"><button id="btn-calc-tco" type="button">Calculate Year-1 Savings</button></div>
      <pre id="tco-out" style="margin-top:12px;">Year-1 SaaS savings and CA AB 853 civil exposure avoided will render here.</pre>
    </section>

    <section id="kit-checkout" class="card">
      <h2>3. Own the 8-File MIT AB 853 Provenance &amp; Polyglot Kit ($19 Once vs $1,200/mo)</h2>
      <p>Includes <code>${kit.files.map((f) => esc(f.name)).join("</code>, <code>")}</code>. Pay $19 USDC/USDT on Base, Arbitrum, Polygon, Optimism, or Ethereum to <code>${PAY_TO_ADDRESS}</code> (<code>gewenbo.eth</code>), or pay via <a href="${PAYPAL_URL}">PayPal $19</a> / <a href="${PAYMENT_PORTAL}">WeChat &amp; Alipay</a>, then verify your <code>txHash</code> for instant ZIP delivery.</p>
      <div class="grid">
        <div>
          <label for="tx-chain">Chain</label>
          <select id="tx-chain">
            ${Object.values(EVM_PAYMENT_CHAINS).map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}
          </select>
        </div>
        <div>
          <label for="tx-hash">Transaction Hash (0x...)</label>
          <input id="tx-hash" placeholder="0x..." />
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;">
        <button id="btn-verify-tx" type="button">Verify &amp; Download ZIP</button>
        <a class="btn btn-ghost" href="/api/kit/download?sample=1">Download Free 2-File Sample ZIP</a>
      </div>
      <pre id="tx-out" style="margin-top:12px;">Ready for instant RPC verification across Base, Arbitrum, Polygon, Optimism, and Ethereum.</pre>
    </section>

    <section class="card">
      <h2>4. Deep Implementation Guides (CA AB 853, C2PA/IPTC &amp; Polyglot Defense)</h2>
      <ul>
        ${TAGGUARD_GUIDES.map((g) => `<li><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a> — ${esc(g.description)}</li>`).join("")}
      </ul>
    </section>

    <script>
      document.getElementById("btn-probe-url").onclick = async () => {
        const url = document.getElementById("media-url").value.trim();
        const out = document.getElementById("tag-out");
        out.textContent = "Probing image URL & inspecting binary provenance chunks...";
        const res = await fetch("/api/public/probe-url", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
        out.textContent = JSON.stringify(await res.json(), null, 2);
      };
      document.getElementById("btn-sample-audit").onclick = async () => {
        const scenario = document.getElementById("sample-select").value;
        const res = await fetch("/api/sample/audit?scenario=" + encodeURIComponent(scenario));
        document.getElementById("tag-out").textContent = JSON.stringify(await res.json(), null, 2);
      };
      document.getElementById("btn-audit-code").onclick = async () => {
        const text = document.getElementById("pipeline-input").value;
        const res = await fetch("/api/public/audit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) });
        document.getElementById("tag-out").textContent = JSON.stringify(await res.json(), null, 2);
      };
      document.getElementById("btn-gen-inject").onclick = async () => {
        const res = await fetch("/api/public/inject-plan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ provider: "PsyverseGen", model: "flux-pro-1.1" }) });
        document.getElementById("tag-out").textContent = JSON.stringify(await res.json(), null, 2);
      };
      document.getElementById("file-upload").onchange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const buf = await file.arrayBuffer();
        const bytes = new Uint8Array(buf);
        let bin = "";
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        const imageBase64 = btoa(bin);
        const res = await fetch("/api/public/audit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ imageBase64, filename: file.name }) });
        document.getElementById("tag-out").textContent = JSON.stringify(await res.json(), null, 2);
      };
      document.getElementById("btn-calc-tco").onclick = async () => {
        const payload = {
          imagesPerMonth: Number(document.getElementById("tco-imgs").value),
          vendorMonthlyUsd: Number(document.getElementById("tco-vendor").value),
          caExposureDays: Number(document.getElementById("tco-days").value),
        };
        const res = await fetch("/api/public/tco", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
        document.getElementById("tco-out").textContent = JSON.stringify(await res.json(), null, 2);
      };
      document.getElementById("btn-verify-tx").onclick = async () => {
        const chain = document.getElementById("tx-chain").value;
        const txHash = document.getElementById("tx-hash").value.trim();
        const res = await fetch("/api/kit/verify-tx", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chain, txHash }) });
        const data = await res.json();
        document.getElementById("tx-out").textContent = JSON.stringify(data, null, 2);
        if (data.verified && data.downloadUrl) window.location.href = data.downloadUrl;
      };
    </script>
  `;

  return layoutHtml({
    title: `${SERVICE_NAME} — CA AB 853 / SB 942 AI Image Provenance & Polyglot Skimmer Auditor`,
    description:
      "Audit PNG/JPEG/WebP/SVG images and Sharp/FFmpeg pipelines for California AB 853 / SB 1000 C2PA/IPTC provenance and 1px icon card skimmers via MCP, CLI & Base USDC x402.",
    canonicalUrl: `${CANONICAL_URL}/`,
    extraHead: `<script type="application/ld+json">${safeJsonLd(ldJson)}</script>`,
    bodyHtml,
  });
}

export function renderGuidePage(guide) {
  const canonicalUrl = `${CANONICAL_URL}/guides/${guide.slug}`;
  const isComparison = guide.slug.includes("-vs-");

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    name: guide.title,
    headline: guide.title,
    description: guide.description,
    url: canonicalUrl,
    author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const bodyHtml = `
    <article class="card">
      <span class="pill">TagGuard Guide</span>
      ${isComparison ? '<span class="pill">TCO &amp; Compliance Comparison</span>' : ""}
      <h1>${esc(guide.title)}</h1>
      <p>${esc(guide.summary)}</p>

      <h2>High-Cost Compliance &amp; Skimmer Pitfalls</h2>
      <ul>
        ${guide.pitfalls.map((p) => `<li>${esc(p)}</li>`).join("")}
      </ul>

      <h2>Capability &amp; Cost Comparison vs ${esc(guide.competitor)}</h2>
      <table>
        <thead><tr><th>Dimension</th><th>TagGuard x402</th><th>${esc(guide.competitor)}</th></tr></thead>
        <tbody>
          ${guide.rows.map((r) => `<tr><td><strong>${esc(r[0])}</strong></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}
        </tbody>
      </table>

      <h2>Interactive AB 853 Exposure &amp; SaaS Savings Estimator</h2>
      <div class="grid">
        <div><label for="g-vendor">Vendor Fee ($/mo)</label><input id="g-vendor" type="number" value="1200" /></div>
        <div><label for="g-hours">Manual QA Hours / Mo</label><input id="g-hours" type="number" value="12" /></div>
        <div><label for="g-days">Uncapped CA Exposure Days</label><input id="g-days" type="number" value="7" /></div>
      </div>
      <div style="margin-top:10px;"><button id="g-calc" type="button">Estimate Year-1 Provenance Savings</button></div>
      <pre id="g-out" style="margin-top:10px;">Click to compare vendor + manual audit hours + CA $5,000/day penalty exposure against the $19 MIT kit.</pre>

      <h2>When to Choose the Alternative</h2>
      <p><strong>Objective trade-off:</strong> ${esc(guide.competitorRule)}</p>

      <h2>Frequently Asked Questions</h2>
      ${guide.faqs.map((f) => `<div style="margin-bottom:12px;"><strong>${esc(f.q)}</strong><p>${esc(f.a)}</p></div>`).join("")}

      <div style="margin-top:16px;display:flex;gap:12px;flex-wrap:wrap;">
        <a class="btn" href="/#tag-auditor">Run Free Provenance Audit</a>
        <a class="btn btn-ghost" href="/#kit-checkout">Download $19 MIT Kit</a>
        <a class="btn btn-ghost" href="${HUB_URL}/?tier=starter">$9 Top-5 Starter Pack</a>
      </div>
    </article>
    <script>
      document.getElementById("g-calc").onclick = () => {
        const vendor = (Number(document.getElementById("g-vendor").value) || 0) * 12;
        const manual = (Number(document.getElementById("g-hours").value) || 0) * 12 * 95;
        const exposure = (Number(document.getElementById("g-days").value) || 0) * 5000;
        const save = Math.max(0, Math.round(vendor + manual - 19));
        document.getElementById("g-out").textContent = "Year-1 SaaS + Eng savings: $" + save.toLocaleString() + "/yr (+ $" + exposure.toLocaleString() + " CA fine exposure avoided, MIT kit $19 once)";
      };
    </script>
  `;

  return layoutHtml({
    title: guide.title,
    description: guide.description,
    canonicalUrl,
    extraHead: `<script type="application/ld+json">${safeJsonLd(articleLd)}</script><script type="application/ld+json">${safeJsonLd(faqLd)}</script>`,
    bodyHtml,
  });
}

export function renderReportPage({ report, target }) {
  const score = report?.complianceScore ?? 0;
  const verdict = report?.verdict || "WARN";
  const bodyHtml = `
    <section class="card">
      <span class="pill">Shareable AB 853 Provenance Report</span>
      <h1>AI Image Provenance &amp; Polyglot Report: ${esc(verdict)} (${score}/100)</h1>
      <p>Target: <code>${esc(target)}</code></p>
      <p><img src="/badge.svg?score=${encodeURIComponent(score)}&verdict=${encodeURIComponent(verdict)}" alt="TagGuard badge" /></p>
      <pre>${esc(JSON.stringify(report, null, 2))}</pre>
      <div style="margin-top:14px;display:flex;gap:12px;flex-wrap:wrap;">
        <a class="btn" href="/#tag-auditor">Audit Another Asset</a>
        <a class="btn btn-ghost" href="/#kit-checkout">Get $19 Provenance Kit</a>
      </div>
    </section>
  `;
  return layoutHtml({
    title: `TagGuard Provenance Report (${verdict} ${score}/100)`,
    description: `Shareable California AB 853 / SB 942 provenance and polyglot skimmer audit report for ${target}`,
    canonicalUrl: `${CANONICAL_URL}/report`,
    bodyHtml,
  });
}
