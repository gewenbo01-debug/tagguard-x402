import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  GITHUB_REPO_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
  TAGGUARD_GUIDES,
} from "./config.js";
import {
  SAMPLE_VULNERABLE_PIPELINE,
  calculateProvenanceTco,
  generateInjectionPlan,
  getSampleAudit,
} from "./tagEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      maxAmountRequired: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      resource: resourceUrl,
      description,
      mimeType: "application/json",
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "POST",
      url: `${baseUrl}/api/tag/audit`,
      pricing: "$0.01 USDC (Base)",
      description:
        "10-rule California AB 853 / SB 942 / SB 1000 AI image provenance (C2PA/IPTC/XMP) & PNG/JPEG/SVG polyglot skimmer audit ($0.01 Base USDC)",
      accepts: buildAccept(
        PRICING.auditAtomic,
        "CA AB 853 / SB 942 Provenance & Polyglot Skimmer Audit ($0.01 Base USDC)",
        `${baseUrl}/api/tag/audit`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/tag/inject-plan`,
      pricing: "$0.01 USDC (Base)",
      description:
        "Generate pure-Node PNG iTXt XMP/IPTC trainedAlgorithmicMedia injector, Sharp .withMetadata() patch & /api/verify-ai-disclosure route ($0.01 Base USDC)",
      accepts: buildAccept(
        PRICING.injectAtomic,
        "AB 853 / IPTC Provenance Injector & Verifier Patch Plan ($0.01 Base USDC)",
        `${baseUrl}/api/tag/inject-plan`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/tag/tco`,
      pricing: "$0.01 USDC (Base)",
      description:
        "Calculate Year-1 provenance SaaS savings & California AB 853 $5,000/day penalty exposure avoided ($0.01 Base USDC)",
      accepts: buildAccept(
        PRICING.tcoAtomic,
        "AI Image Provenance Compliance TCO & Fine Exposure Calculator ($0.01 Base USDC)",
        `${baseUrl}/api/tag/tco`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/tag/fixtures`,
      pricing: "$0.01 USDC (Base)",
      description:
        "Calibrated untagged, C2PA-compliant, 1px PNG polyglot skimmer & SVG XSS test fixtures ($0.01 Base USDC)",
      accepts: buildAccept(
        PRICING.fixturesAtomic,
        "Calibrated AB 853 & Polyglot Skimmer Test Fixtures ($0.01 Base USDC)",
        `${baseUrl}/api/tag/fixtures`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — CA AB 853 / SB 942 AI Image Provenance & Polyglot Skimmer Auditor`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/audit`,
    resources: endpoints.map((e) => e.url),
    accepts: endpoints[0].accepts,
    endpoints,
    discovery: {
      mcp: `${baseUrl}/mcp`,
      mcpManifest: `${baseUrl}/.well-known/mcp.json`,
      openapi: `${baseUrl}/openapi.json`,
      llms: `${baseUrl}/llms.txt`,
    },
    hub: HUB_URL,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_ID,
    displayName: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "California AB 853 / SB 942 / SB 1000 AI image provenance (C2PA/IPTC/XMP) & PNG/JPEG/SVG polyglot skimmer auditor via x402 ($0.01), MCP & CLI.",
    url: baseUrl,
    mcpEndpoint: `${baseUrl}/mcp`,
    transport: "streamable-http",
    repository: GITHUB_REPO_URL,
    paymentPortal: PAYMENT_PORTAL,
    payTo: PAY_TO_ADDRESS,
    hub: HUB_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  const sample = getSampleAudit("untagged_sharp_pipeline");
  const injectSample = generateInjectionPlan({ provider: "PsyverseGen", model: "flux-pro-1.1" });
  const tcoSample = calculateProvenanceTco({});

  return {
    openapi: "3.1.0",
    info: {
      title: `${SERVICE_NAME} API`,
      version: SERVICE_VERSION,
      description:
        "10-rule California AB 853 / SB 942 / SB 1000 AI media provenance (C2PA/IPTC/XMP) & polyglot icon skimmer auditor, injector & TCO calculator.",
      "x-guidance":
        "Use free GET /api/sample/audit for calibrated demos. Call POST /api/tag/audit ($0.01 Base USDC) or POST /api/tag/inject-plan ($0.01 Base USDC) for live audits, or connect Streamable HTTP MCP at /mcp.",
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: { summary: "Service health & pricing metadata", responses: { 200: { description: "Healthy JSON payload" } } },
      },
      "/api/sample/audit": {
        get: {
          summary: "Free calibrated AB 853 & polyglot skimmer sample audit",
          parameters: [{ name: "scenario", in: "query", schema: { type: "string" } }],
          responses: { 200: { description: "Sample provenance audit output" } },
        },
      },
      "/api/tag/audit": {
        post: {
          summary: "10-rule CA AB 853 / SB 942 provenance & polyglot image skimmer audit",
          "x-payment-info": {
            payable: true,
            amountUsd: PRICING.auditUsd,
            network: "eip155:8453",
            asset: BASE_USDC_ADDRESS,
            payTo: PAY_TO_ADDRESS,
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    imageBase64: { type: "string" },
                    text: { type: "string" },
                    url: { type: "string", format: "uri" },
                    filename: { type: "string" },
                  },
                },
                example: { text: SAMPLE_VULNERABLE_PIPELINE.slice(0, 140), filename: "generate-image.js" },
              },
            },
          },
          responses: {
            200: { description: "Provenance audit findings & score", content: { "application/json": { example: sample } } },
            402: { description: "Payment Required (x402 Base USDC)" },
          },
        },
      },
      "/api/tag/inject-plan": {
        post: {
          summary: "Generate pure-Node PNG iTXt XMP/IPTC injector, Sharp patch & SB 942 verifier route",
          "x-payment-info": {
            payable: true,
            amountUsd: PRICING.injectUsd,
            network: "eip155:8453",
            asset: BASE_USDC_ADDRESS,
            payTo: PAY_TO_ADDRESS,
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    provider: { type: "string" },
                    model: { type: "string" },
                    domain: { type: "string" },
                  },
                },
                example: { provider: "PsyverseGen", model: "flux-pro-1.1", domain: "api.example.com" },
              },
            },
          },
          responses: {
            200: { description: "Provenance injector & compliance patches", content: { "application/json": { example: injectSample } } },
            402: { description: "Payment Required (x402 Base USDC)" },
          },
        },
      },
      "/api/tag/tco": {
        post: {
          summary: "Calculate provenance SaaS savings & CA AB 853 $5,000/day penalty exposure avoided",
          "x-payment-info": {
            payable: true,
            amountUsd: PRICING.tcoUsd,
            network: "eip155:8453",
            asset: BASE_USDC_ADDRESS,
            payTo: PAY_TO_ADDRESS,
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    imagesPerMonth: { type: "number" },
                    vendorMonthlyUsd: { type: "number" },
                    caExposureDays: { type: "number" },
                  },
                },
                example: { imagesPerMonth: 50000, vendorMonthlyUsd: 1200, caExposureDays: 7 },
              },
            },
          },
          responses: {
            200: { description: "Provenance TCO report", content: { "application/json": { example: tcoSample } } },
            402: { description: "Payment Required (x402 Base USDC)" },
          },
        },
      },
      "/api/tag/fixtures": {
        get: {
          summary: "Fetch calibrated binary PNG/SVG AB 853 & polyglot skimmer test fixtures",
          "x-payment-info": {
            payable: true,
            amountUsd: PRICING.fixturesUsd,
            network: "eip155:8453",
            asset: BASE_USDC_ADDRESS,
            payTo: PAY_TO_ADDRESS,
          },
          parameters: [{ name: "scenario", in: "query", required: false, schema: { type: "string", default: "all" } }],
          responses: {
            200: { description: "Calibrated fixture pack" },
            402: { description: "Payment Required (x402 Base USDC)" },
          },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Zero-dependency California AB 853 / SB 942 / SB 1000 AI image provenance (C2PA / IPTC / XMP) auditor, PNG/JPEG/SVG polyglot card-skimmer detector, and pure-Node iTXt injector.

- Home & Interactive Auditor: ${baseUrl}/
- Remote MCP (Streamable HTTP): ${baseUrl}/mcp
- x402 Catalog: ${baseUrl}/.well-known/x402.json
- OpenAPI 3.1: ${baseUrl}/openapi.json
- Shareable Report: ${baseUrl}/report?scenario=polyglot_icon_skimmer
- Paid x402 Endpoints (Base USDC -> ${PAY_TO_ADDRESS}):
  - POST ${baseUrl}/api/tag/audit ($0.01)
  - POST ${baseUrl}/api/tag/inject-plan ($0.01)
  - POST ${baseUrl}/api/tag/tco ($0.01)
  - GET ${baseUrl}/api/tag/fixtures ($0.01)
- $19 MIT Provenance & Polyglot Kit: ${baseUrl}/#kit-checkout
- Sovereign AI All-120-Kit Bundle ($59): ${HUB_URL}/
- Guides:
${TAGGUARD_GUIDES.map((g) => `  - ${baseUrl}/guides/${g.slug} — ${g.title}`).join("\n")}
`;
}
