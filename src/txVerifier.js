import crypto from "node:crypto";
import { EVM_PAYMENT_CHAINS, PAY_TO_ADDRESS, PRICING, TAGGUARD_SIGNING_SECRET } from "./config.js";
import { KIT_FILES } from "./kitFiles.js";

const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function buildZipBuffer(files = KIT_FILES, rootDir = "tagguard-provenance-kit/") {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBuf = Buffer.from(`${rootDir}${file.name}`, "utf8");
    const dataBuf = Buffer.from(file.content, "utf8");
    const crc = crc32(dataBuf);

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0x5421, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(dataBuf.length, 18);
    local.writeUInt32LE(dataBuf.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    nameBuf.copy(local, 30);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0x5421, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(dataBuf.length, 20);
    central.writeUInt32LE(dataBuf.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);

    localParts.push(local, dataBuf);
    centralParts.push(central);
    offset += local.length + dataBuf.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

export function buildSampleZipBuffer() {
  return buildZipBuffer(KIT_FILES.slice(0, 2), "tagguard-sample-kit/");
}

export function getKitManifest() {
  return {
    kitId: "tagguard-provenance-kit-v1.0",
    priceUsd: PRICING.kitUsd,
    filesCount: KIT_FILES.length,
    files: KIT_FILES.map((f) => ({ name: f.name, bytes: Buffer.byteLength(f.content, "utf8") })),
  };
}

export function signKitToken({ txHash, chain, symbol, amountUsd, ttlSec = 86400 * 30 }) {
  const payload = {
    kit: "tagguard-provenance-kit-v1.0",
    txHash,
    chain,
    symbol,
    amountUsd,
    exp: Math.floor(Date.now() / 1000) + ttlSec,
  };
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", TAGGUARD_SIGNING_SECRET).update(b64).digest("base64url");
  return `${b64}.${sig}`;
}

export function verifyKitToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return { valid: false, reason: "malformed_token" };
  const [b64, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", TAGGUARD_SIGNING_SECRET).update(b64).digest("base64url");
  const sigBuf = Buffer.from(sig || "");
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, reason: "invalid_signature" };
  }
  try {
    const payload = JSON.parse(Buffer.from(b64, "base64url").toString("utf8"));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return { valid: false, reason: "expired_token" };
    }
    return { valid: true, payload };
  } catch {
    return { valid: false, reason: "invalid_payload" };
  }
}

export function evaluateTransferReceipt(receipt, chainConfig, minUsd = PRICING.kitUsd) {
  if (!receipt || receipt.status !== "0x1") {
    return { verified: false, reason: "Transaction failed or still pending." };
  }
  const targetPadded = `0x000000000000000000000000${PAY_TO_ADDRESS.slice(2).toLowerCase()}`;
  const tokenMap = Object.fromEntries(
    Object.entries(chainConfig.tokens || {}).map(([sym, addr]) => [addr.toLowerCase(), sym])
  );

  for (const log of receipt.logs || []) {
    const tokenSym = tokenMap[(log.address || "").toLowerCase()];
    if (!tokenSym) continue;
    const topics = (log.topics || []).map((t) => String(t).toLowerCase());
    if (topics[0] !== TRANSFER_TOPIC || topics[2] !== targetPadded) continue;
    const rawVal = BigInt(log.data || "0x0");
    const usdVal = Number(rawVal) / 10 ** (chainConfig.decimals || 6);
    if (usdVal + 1e-6 >= minUsd) {
      return {
        verified: true,
        chain: chainConfig.id,
        symbol: tokenSym,
        amountUsd: Number(usdVal.toFixed(6)),
      };
    }
  }
  return {
    verified: false,
    reason: `No USDC/USDT transfer >= $${minUsd} to ${PAY_TO_ADDRESS} found in receipt logs.`,
  };
}

export async function verifyOnChainStablecoinOrder({
  txHash,
  chain = "base",
  fetchFn = globalThis.fetch,
}) {
  if (!txHash || !/^0x[a-fA-F0-9]{64}$/.test(String(txHash).trim())) {
    return { verified: false, reason: "Invalid txHash format (expected 0x + 64 hex chars)." };
  }
  const chainConfig = EVM_PAYMENT_CHAINS[String(chain).toLowerCase()];
  if (!chainConfig) {
    return { verified: false, reason: `Unsupported chain: ${chain}` };
  }
  try {
    const res = await fetchFn(chainConfig.rpc, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_getTransactionReceipt",
        params: [String(txHash).trim()],
      }),
    });
    const json = await res.json();
    const evaluation = evaluateTransferReceipt(json?.result, chainConfig, PRICING.kitUsd);
    if (!evaluation.verified) return evaluation;
    const token = signKitToken({
      txHash: String(txHash).trim(),
      chain: chainConfig.id,
      symbol: evaluation.symbol,
      amountUsd: evaluation.amountUsd,
    });
    return {
      verified: true,
      chain: chainConfig.id,
      symbol: evaluation.symbol,
      amountUsd: evaluation.amountUsd,
      token,
      downloadUrl: `/api/kit/download?token=${encodeURIComponent(token)}`,
    };
  } catch (err) {
    return { verified: false, reason: `RPC verification error: ${err.message}` };
  }
}
