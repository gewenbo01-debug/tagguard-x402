import {
  BASE_USDC_ADDRESS,
  FACILITATOR_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  SERVICE_NAME,
} from "./config.js";
import { getSampleAudit } from "./tagEngine.js";

export function buildPaymentRequirements({ amountAtomic, resourceUrl, description }) {
  return {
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
  };
}

export function buildPaymentRequiredBody({
  amountAtomic,
  resourceUrl,
  description,
  bazaarMeta = null,
}) {
  const requirements = buildPaymentRequirements({ amountAtomic, resourceUrl, description });
  const priceUsd = (Number(amountAtomic) / 1e6).toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
  const method = bazaarMeta?.method || "POST";
  const queryParams = bazaarMeta?.queryParams || { scenario: "all" };
  const bodyParams = bazaarMeta?.bodyParams || {
    text: "const out = await sharp(buf).resize(1024).jpeg().toBuffer();",
    filename: "generate-image.js",
  };
  const requiredParams = bazaarMeta?.requiredParams || [];
  const sample = getSampleAudit("untagged_sharp_pipeline");
  const outputExample = bazaarMeta?.outputExample || {
    ok: true,
    verdict: sample.verdict,
    complianceScore: sample.complianceScore,
    findingsCount: sample.findingsCount,
  };

  const inputInfo =
    method === "GET"
      ? { type: "http", method, queryParams }
      : { type: "http", method, bodyType: "json", body: bodyParams };

  const inputSchemaProps =
    method === "GET"
      ? {
          queryParams: {
            type: "object",
            properties: Object.fromEntries(Object.keys(queryParams).map((k) => [k, { type: "string" }])),
            required: requiredParams,
          },
        }
      : {
          bodyType: { type: "string", const: "json" },
          body: {
            type: "object",
            properties: Object.fromEntries(
              Object.entries(bodyParams).map(([k, v]) => [
                k,
                {
                  type: Array.isArray(v)
                    ? "array"
                    : typeof v === "boolean"
                    ? "boolean"
                    : typeof v === "number"
                    ? "number"
                    : typeof v === "object" && v !== null
                    ? "object"
                    : "string",
                },
              ])
            ),
            required: requiredParams,
          },
        };

  return {
    x402Version: 2,
    error: "Payment Required",
    message: `This endpoint requires $${priceUsd} USDC on Base (eip155:8453) via x402.`,
    resource: {
      url: resourceUrl,
      description,
      mimeType: "application/json",
    },
    accepts: [requirements],
    extensions: {
      bazaar: {
        name: bazaarMeta?.name || SERVICE_NAME,
        description,
        info: {
          input: inputInfo,
          output: {
            type: "json",
            example: outputExample,
          },
        },
        schema: {
          $schema: "https://json-schema.org/draft/2020-12/schema",
          type: "object",
          properties: {
            input: {
              type: "object",
              properties: inputSchemaProps,
              required: method === "GET" ? ["queryParams"] : ["bodyType", "body"],
            },
          },
        },
      },
    },
    paymentPortal: PAYMENT_PORTAL,
  };
}

export function encodeBase64Json(obj) {
  return Buffer.from(JSON.stringify(obj), "utf8").toString("base64");
}

export function buildCompactPaymentHeader(paymentRequiredBody) {
  return encodeBase64Json({
    x402Version: paymentRequiredBody.x402Version,
    resource: paymentRequiredBody.resource,
    accepts: paymentRequiredBody.accepts,
  });
}

export function extractPaymentHeader(req) {
  const headers = req?.headers || {};
  const sig = headers["payment-signature"] || headers["PAYMENT-SIGNATURE"];
  if (sig) return { headerName: "PAYMENT-SIGNATURE", raw: String(sig).trim() };
  const xpay = headers["x-payment"] || headers["X-PAYMENT"];
  if (xpay) return { headerName: "X-PAYMENT", raw: String(xpay).trim() };
  return null;
}

function normalizePaymentPayload(decoded) {
  if (!decoded || typeof decoded !== "object") return decoded;
  if (decoded.x402Version === 2 && decoded.accepted) return decoded;
  if (decoded.accepted && !decoded.x402Version) {
    return { x402Version: 2, ...decoded };
  }
  return decoded;
}

export async function verifyAndSettleX402({
  req,
  amountAtomic,
  resourceUrl,
  description,
  preVerifyFn = null,
  fetchFn = globalThis.fetch,
}) {
  const extracted = extractPaymentHeader(req);
  if (!extracted) {
    return { status: 402, paid: false, reason: "missing_payment_header" };
  }

  let paymentPayload;
  try {
    const rawStr = extracted.raw;
    const jsonText = rawStr.startsWith("{") ? rawStr : Buffer.from(rawStr, "base64").toString("utf8");
    paymentPayload = normalizePaymentPayload(JSON.parse(jsonText));
  } catch {
    return { status: 400, paid: false, reason: "invalid_payment_header_encoding" };
  }

  if (typeof preVerifyFn === "function") {
    const check = await preVerifyFn();
    if (!check?.ok) {
      return { status: 400, paid: false, reason: check?.error || "invalid_input" };
    }
  }

  const paymentRequirements = buildPaymentRequirements({ amountAtomic, resourceUrl, description });
  try {
    const verifyRes = await fetchFn(`${FACILITATOR_URL}/verify`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ x402Version: paymentPayload.x402Version || 2, paymentPayload, paymentRequirements }),
    });
    const verifyData = await verifyRes.json().catch(() => ({}));
    if (!verifyRes.ok || !verifyData?.isValid) {
      return {
        status: 402,
        paid: false,
        reason: verifyData?.invalidReason || verifyData?.error || "payment_verification_failed",
      };
    }

    const settleRes = await fetchFn(`${FACILITATOR_URL}/settle`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ x402Version: paymentPayload.x402Version || 2, paymentPayload, paymentRequirements }),
    });
    const settleData = await settleRes.json().catch(() => ({}));
    if (!settleRes.ok || !settleData?.success) {
      return {
        status: 402,
        paid: false,
        reason: settleData?.errorReason || settleData?.error || "payment_settlement_failed",
      };
    }

    const paymentResponseHeader = encodeBase64Json(settleData);
    return {
      status: 200,
      paid: true,
      settleData,
      paymentResponseHeader,
    };
  } catch (err) {
    return { status: 502, paid: false, reason: `facilitator_error: ${err.message}` };
  }
}
