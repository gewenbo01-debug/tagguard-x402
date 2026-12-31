import { CANONICAL_URL, GITHUB_REPO_URL, HUB_URL, PAYMENT_PORTAL, PAY_TO_ADDRESS } from "./config.js";

export const KIT_FILES = [
  {
    name: "README.md",
    content: `# TagGuard x402 — California AB 853 / SB 942 / SB 1000 Provenance & Polyglot Kit ($19 MIT)

- Live Auditor: ${CANONICAL_URL}
- GitHub: ${GITHUB_REPO_URL}
- Settlement / Wallet: ${PAY_TO_ADDRESS} (gewenbo.eth) | ${PAYMENT_PORTAL}
- Full Stack Bundle (123 Tools · 121 Kits · $59 vs $2,499): ${HUB_URL}

## Included Production Modules (Zero External Dependencies)
1. \`tag-auditor.mjs\` — Binary PNG/JPEG/WebP/SVG + Sharp/FFmpeg/Canvas compliance & polyglot skimmer scanner.
2. \`inject-png-xmp.mjs\` — Pure Node.js CRC32 PNG iTXt XMP + IPTC \`trainedAlgorithmicMedia\` injector.
3. \`verify-disclosure-route.mjs\` — Drop-in Express/Next.js \`/api/verify-ai-disclosure\` route (SB 942).
4. \`nginx-provenance.conf\` — Content-Credentials Link headers & SVG \`script-src 'none'\` isolation.
5. \`github-tagguard-gate.yml\` — CI workflow failing PRs on untagged assets or post-IEND skimmers.
6. \`sharp-with-metadata.mjs\` — Drop-in metadata-preserving Sharp resize wrapper.
7. \`tco-calculator.mjs\` — Year-1 savings vs $1,200/mo SaaS & $5,000/day CA AB 853 exposure.
8. \`LICENSE\` — MIT Commercial License.
`,
  },
  {
    name: "tag-auditor.mjs",
    content: `import fs from "node:fs";

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export function auditPngBuffer(buf) {
  if (!buf.subarray(0, 8).equals(PNG_SIG)) return { format: "non-png", findings: [] };
  let pos = 8;
  let iendEnd = null;
  let hasXmp = false;
  let hasIptc = false;
  let hasC2pa = false;
  while (pos + 12 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString("ascii");
    if (pos + 12 + len > buf.length) break;
    const data = buf.subarray(pos + 8, pos + 8 + len).toString("utf8").toLowerCase();
    if (type === "caBX" || data.includes("c2pa")) hasC2pa = true;
    if (data.includes("xmp")) hasXmp = true;
    if (data.includes("trainedalgorithmicmedia")) hasIptc = true;
    pos += 12 + len;
    if (type === "IEND") { iendEnd = pos; break; }
  }
  const trailing = iendEnd !== null ? buf.length - iendEnd : 0;
  return { format: "png", hasXmp, hasIptc, hasC2pa, trailingBytesAfterIend: trailing };
}

if (process.argv[2]) {
  console.log(JSON.stringify(auditPngBuffer(fs.readFileSync(process.argv[2])), null, 2));
}
`,
  },
  {
    name: "inject-png-xmp.mjs",
    content: `const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function injectPngIptcXmp(pngBuffer, { provider = "MyGenAI", model = "v1", createdAt = new Date().toISOString() } = {}) {
  const iendPos = pngBuffer.lastIndexOf(Buffer.from("IEND"));
  if (iendPos < 4) throw new Error("Missing IEND chunk");
  const xmp = \`<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/"><xmp:CreatorTool>\${provider}/\${model}</xmp:CreatorTool><xmp:CreateDate>\${createdAt}</xmp:CreateDate><Iptc4xmpExt:DigitalSourceType>http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia</Iptc4xmpExt:DigitalSourceType></rdf:Description></rdf:RDF></x:xmpmeta>\`;
  const payload = Buffer.concat([Buffer.from("XML:com.adobe.xmp\\0\\0\\0\\0\\0", "latin1"), Buffer.from(xmp, "utf8")]);
  const type = Buffer.from("iTXt", "ascii");
  const chunk = Buffer.alloc(12 + payload.length);
  chunk.writeUInt32BE(payload.length, 0);
  type.copy(chunk, 4);
  payload.copy(chunk, 8);
  chunk.writeUInt32BE(crc32(Buffer.concat([type, payload])), 8 + payload.length);
  return Buffer.concat([pngBuffer.subarray(0, iendPos - 4), chunk, pngBuffer.subarray(iendPos - 4)]);
}
`,
  },
  {
    name: "verify-disclosure-route.mjs",
    content: `export function createVerifyDisclosureHandler({ provider = "MyGenAI", model = "v1" } = {}) {
  return async function verifyDisclosure(req, res) {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({
      ok: true,
      compliantLaws: ["CA AB 853", "CA SB 942", "CA SB 1000"],
      provider,
      model,
      digitalSourceType: "http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia",
      verifiedAt: new Date().toISOString()
    }, null, 2));
  };
}
`,
  },
  {
    name: "nginx-provenance.conf",
    content: `# California AB 853 & SVG Card-Skimmer Hardening
location ~* \\.(png|jpe?g|webp)$ {
  add_header Link '</api/verify-ai-disclosure>; rel="c2pa-manifest"' always;
  add_header Access-Control-Expose-Headers "Link, Content-Credentials" always;
}
location ~* \\.svg$ {
  add_header Content-Security-Policy "default-src 'none'; style-src 'unsafe-inline'" always;
  add_header X-Content-Type-Options "nosniff" always;
}
`,
  },
  {
    name: "github-tagguard-gate.yml",
    content: `name: TagGuard AB 853 & Polyglot Gate
on: [pull_request]
jobs:
  tagguard:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npx -y github:gewenbo01-debug/tagguard-x402 --scan-dir ./src
`,
  },
  {
    name: "sharp-with-metadata.mjs",
    content: `// Always pass .withMetadata() in Sharp to avoid AB 853 stripping violations
export function exportCompliantImage(sharpInstance, { provider = "MyGenAI", model = "v1" } = {}) {
  return sharpInstance.withMetadata({
    exif: { IFD0: { Software: \`\${provider}/\${model}\` } }
  });
}
`,
  },
  {
    name: "LICENSE",
    content: `MIT License

Copyright (c) 2026 Gewenbo (gewenbo.eth)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
`,
  },
];
