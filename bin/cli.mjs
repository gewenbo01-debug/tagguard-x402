#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { handleMcpRequest } from "../src/mcp.js";
import {
  auditMediaOrPipeline,
  calculateProvenanceTco,
  generateInjectionPlan,
  getSampleAudit,
} from "../src/tagEngine.js";

const args = process.argv.slice(2);

function getArg(flag, fallback = null) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("--")) return args[idx + 1];
  return fallback;
}

const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg"]);
const CODE_EXTS = new Set([".js", ".mjs", ".ts", ".tsx", ".py", ".go"]);

function collectFiles(dirPath, limit = 40) {
  const results = [];
  const skip = new Set(["node_modules", ".git", "dist", ".next"]);
  function walk(dir) {
    if (results.length >= limit) return;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (results.length >= limit) return;
      if (skip.has(ent.name)) continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else {
        const ext = path.extname(ent.name).toLowerCase();
        if (IMAGE_EXTS.has(ext) || CODE_EXTS.has(ext)) results.push(full);
      }
    }
  }
  walk(dirPath);
  return results;
}

function scanSingleFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (IMAGE_EXTS.has(ext) && ext !== ".svg") {
    const b64 = fs.readFileSync(filePath).toString("base64");
    return auditMediaOrPipeline({ imageBase64: b64, filename: path.basename(filePath), target: filePath });
  }
  const text = fs.readFileSync(filePath, "utf8");
  return auditMediaOrPipeline({ text, filename: path.basename(filePath), target: filePath });
}

if (args.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const reply = await handleMcpRequest(rpc);
      if (reply !== null) process.stdout.write(`${JSON.stringify(reply)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
} else if (args.includes("--scan")) {
  const filePath = path.resolve(getArg("--scan", "package.json"));
  const res = scanSingleFile(filePath);
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.verdict === "BLOCK" ? 2 : 0);
} else if (args.includes("--scan-dir")) {
  const dirPath = path.resolve(getArg("--scan-dir", "."));
  const files = collectFiles(dirPath);
  const reports = files.map((f) => scanSingleFile(f));
  const blocked = reports.filter((r) => r.verdict === "BLOCK").length;
  console.log(JSON.stringify({ ok: true, scannedFilesCount: files.length, blockedCount: blocked, reports }, null, 2));
  process.exit(blocked > 0 ? 2 : 0);
} else if (args.includes("--audit")) {
  const scenario = getArg("--scenario", "polyglot_icon_skimmer");
  const res = getSampleAudit(scenario);
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.verdict === "BLOCK" ? 2 : 0);
} else if (args.includes("--inject-plan")) {
  const provider = getArg("--provider", "Psyverse GenAI Studio");
  const model = getArg("--model", "flux-pro-1.1");
  console.log(JSON.stringify(generateInjectionPlan({ provider, model }), null, 2));
} else if (args.includes("--tco")) {
  const imgs = Number(getArg("--images", "50000"));
  console.log(JSON.stringify(calculateProvenanceTco({ imagesPerMonth: imgs }), null, 2));
} else {
  console.log(
    JSON.stringify(
      {
        name: "tagguard-x402",
        usage: [
          "tagguard-x402 --stdio",
          "tagguard-x402 --scan ./avatar.png",
          "tagguard-x402 --scan-dir ./public",
          "tagguard-x402 --audit --scenario polyglot_icon_skimmer",
          "tagguard-x402 --inject-plan --provider PsyverseGen --model flux-pro-1.1",
          "tagguard-x402 --tco --images 50000",
        ],
      },
      null,
      2
    )
  );
}
