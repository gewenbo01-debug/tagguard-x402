import { CANONICAL_URL, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import {
  SAMPLE_VULNERABLE_PIPELINE,
  auditMediaOrPipeline,
  calculateProvenanceTco,
  generateInjectionPlan,
  getSampleAudit,
  probeLiveMediaUrl,
} from "./tagEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "audit_ai_provenance",
    description:
      "Audit raw PNG/JPEG/WebP/SVG images (base64), Sharp/FFmpeg pipeline code, or public HTTPS image URLs against 10 California AB 853 / SB 942 / SB 1000 provenance & polyglot card-skimmer rules (TAG-01..TAG-10).",
    annotations: {
      title: "CA AB 853 Provenance & Polyglot Skimmer Auditor",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        imageBase64: { type: "string", maxLength: 524288, description: "Optional base64 or data:image payload" },
        text: { type: "string", maxLength: 262144, description: "Pipeline source code or SVG markup to audit" },
        url: { type: "string", format: "uri", description: "Optional public http/https image or app URL (SSRF guarded)" },
        filename: { type: "string", description: "Optional filename context (e.g. avatar.png or upload.js)" },
        scenario: { type: "string", description: "Optional calibrated scenario ID" },
      },
    },
  },
  {
    name: "generate_ab853_injector",
    description:
      "Generate pure-Node PNG iTXt XMP/IPTC trainedAlgorithmicMedia injector code, Sharp .withMetadata() patch, Express /api/verify-ai-disclosure handler, and Nginx Content-Credentials config.",
    annotations: {
      title: "AB 853 / IPTC Metadata Injector Generator",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        provider: { type: "string", description: "AI generator company or tool name" },
        model: { type: "string", description: "Model identifier (e.g. flux-pro-1.1)" },
        domain: { type: "string", description: "Public domain hosting /api/verify-ai-disclosure" },
        target: { type: "string", description: "Target pipeline name" },
      },
    },
  },
  {
    name: "calculate_provenance_tco",
    description:
      "Calculate Year-1 savings vs enterprise C2PA SaaS ($1,200/mo) plus California AB 853 / SB 942 $5,000/day penalty exposure avoided.",
    annotations: {
      title: "AI Provenance Compliance TCO Calculator",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        imagesPerMonth: { type: "number", minimum: 100 },
        vendorMonthlyUsd: { type: "number", minimum: 0 },
        manualHoursPerMonth: { type: "number", minimum: 0 },
        caExposureDays: { type: "number", minimum: 0 },
      },
    },
  },
  {
    name: "get_tagguard_health",
    description: "Return TagGuard x402 service metadata, Base USDC settlement address, and rule coverage.",
    annotations: {
      title: "TagGuard Service Health",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id, result };
}

function jsonRpcError(id, code, message, data) {
  return { jsonrpc: "2.0", id, error: data ? { code, message, data } : { code, message } };
}

export async function handleMcpRequest(rpc, req = null, deps = {}) {
  if (!rpc || typeof rpc !== "object") {
    return jsonRpcError(null, -32600, "Invalid JSON-RPC payload");
  }
  const { id = null, method, params = {} } = rpc;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }

  if (method === "initialize") {
    const requestedVersion = params?.protocolVersion || "2025-03-26";
    return jsonRpcResult(id, {
      protocolVersion: requestedVersion,
      capabilities: { tools: { listChanged: false } },
      serverInfo: {
        name: SERVICE_ID,
        title: SERVICE_NAME,
        version: SERVICE_VERSION,
      },
    });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: TOOL_LIST });
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};

    if (toolName === "get_tagguard_health") {
      return jsonRpcResult(id, {
        content: [
          {
            type: "text",
            text: JSON.stringify({ ok: true, service: SERVICE_NAME, version: SERVICE_VERSION, pricing: PRICING }, null, 2),
          },
        ],
      });
    }

    if (toolName === "calculate_provenance_tco") {
      const out = calculateProvenanceTco(args);
      return jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] });
    }

    if (toolName === "audit_ai_provenance") {
      let out;
      if (args.url) {
        out = await probeLiveMediaUrl(args.url, deps);
      } else if (args.imageBase64 || args.text) {
        out = auditMediaOrPipeline({
          imageBase64: args.imageBase64 || "",
          text: args.text || "",
          filename: args.filename || "asset.png",
        });
      } else {
        out = getSampleAudit(args.scenario || "untagged_sharp_pipeline");
      }
      return jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] });
    }

    if (toolName === "generate_ab853_injector") {
      const paymentHeader = req ? extractPaymentHeader(req) : { raw: "local-stdio" };
      if (req && !paymentHeader && !args.freePreview) {
        const payBody = buildPaymentRequiredBody({
          amountAtomic: PRICING.injectAtomic,
          resourceUrl: `${CANONICAL_URL}/api/tag/inject-plan`,
          description: "AB 853 / IPTC Metadata Injector & Verifier Patch Plan ($0.01 Base USDC)",
        });
        return jsonRpcResult(id, {
          isError: true,
          content: [{ type: "text", text: JSON.stringify(payBody, null, 2) }],
        });
      }
      if (req && paymentHeader) {
        const settle = await verifyAndSettleX402({
          req,
          amountAtomic: PRICING.injectAtomic,
          resourceUrl: `${CANONICAL_URL}/api/tag/inject-plan`,
          description: "AB 853 / IPTC Metadata Injector & Verifier Patch Plan ($0.01 Base USDC)",
          fetchFn: deps.fetchFn,
        });
        if (!settle.paid) {
          return jsonRpcResult(id, {
            isError: true,
            content: [{ type: "text", text: JSON.stringify({ error: settle.reason }, null, 2) }],
          });
        }
      }
      const out = generateInjectionPlan({
        provider: args.provider || "Psyverse GenAI Studio",
        model: args.model || "flux-pro-1.1",
        domain: args.domain || "api.example.com",
        target: args.target || "image-pipeline",
      });
      return jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] });
    }

    return jsonRpcError(id, -32601, `Unknown tool: ${toolName}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
