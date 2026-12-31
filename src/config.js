export const PORT = Number(process.env.PORT || 3000);
export const SERVICE_ID = "io.github.gewenbo01-debug/tagguard-x402";
export const SERVICE_NAME = "TagGuard x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://tagguard.psyverse.fun";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/tagguard-x402";
export const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/tagguard-x402";
export const GLAMA_BADGE_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/tagguard-x402/badges/score.svg";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payapi.network";

export const TAGGUARD_SIGNING_SECRET =
  process.env.TAGGUARD_SIGNING_SECRET || "tagguard-x402-v1-hmac-signing-key-gewenbo";

// Priced at $0.01 USDC so every endpoint qualifies for AgenticTrade, x402dash, x402scan, and PayAPI Market.
export const PRICING = {
  auditUsd: 0.01,
  auditAtomic: "10000",
  injectUsd: 0.01,
  injectAtomic: "10000",
  tcoUsd: 0.01,
  tcoAtomic: "10000",
  fixturesUsd: 0.01,
  fixturesAtomic: "10000",
  kitUsd: 19,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    id: "base",
    chainId: 8453,
    name: "Base Mainnet",
    rpc: process.env.BASE_RPC_URL || "https://base-rpc.publicnode.com",
    tokens: { USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
    decimals: 6,
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    id: "arbitrum",
    chainId: 42161,
    name: "Arbitrum One",
    rpc: process.env.ARBITRUM_RPC_URL || "https://arbitrum-one-rpc.publicnode.com",
    tokens: {
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    },
    decimals: 6,
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    id: "polygon",
    chainId: 137,
    name: "Polygon PoS",
    rpc: process.env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    },
    decimals: 6,
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    id: "ethereum",
    chainId: 1,
    name: "Ethereum Mainnet",
    rpc: process.env.ETH_RPC_URL || "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
    decimals: 6,
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    id: "optimism",
    chainId: 10,
    name: "Optimism",
    rpc: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
    tokens: {
      USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    },
    decimals: 6,
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const SAMPLE_SCENARIOS = [
  { id: "untagged_sharp_pipeline", label: "Sharp Image Pipeline Stripping Metadata + No /verify Endpoint (BLOCK)" },
  { id: "polyglot_icon_skimmer", label: "1x1 PNG Polyglot Trailing Card Skimmer Payload After IEND (BLOCK)" },
  { id: "legacy_png_no_c2pa", label: "PNG With Partial XMP Software Tag But Missing IPTC/C2PA Claim (WARN)" },
  { id: "ab853_c2pa_compliant", label: "California AB 853 / SB 942 / SB 1000 C2PA + IPTC Compliant Asset (PASS)" },
];

export const TAGGUARD_GUIDES = [
  {
    slug: "california-ab853-sb942-sb1000-ai-image-compliance",
    title: "TagGuard vs Enterprise C2PA Platforms: California AB 853, SB 942 & SB 1000 Checklist",
    description:
      "Audit AI image pipelines for California AB 853, SB 942, and SB 1000 ($5,000/day penalty) without $1,200/mo SaaS contracts.",
    summary:
      "California SB 1000 removed the 1-million-user threshold from SB 942, while AB 853 expands platform and hosting enforcement starting January 1, 2027. Every public generative AI tool and hosting pipeline serving California must embed latent provenance tags, avoid stripping metadata during resizing, and expose a free verification endpoint or risk $5,000 per violation per day.",
    competitor: "Enterprise Content Provenance SaaS ($1,200-$3,000/mo)",
    competitorRule:
      "Choose enterprise provenance SaaS if your media organization requires managed hardware HSM signing keys, broadcast video watermarking SLAs, and legal indemnity insurance; choose TagGuard when engineering teams need instant <10ms binary C2PA/IPTC/XMP verification, Sharp/FFmpeg strip checks, and CI gates with zero recurring SaaS fees.",
    pitfalls: [
      "Calling sharp(input).jpeg() or ffmpeg without metadata preservation silently strips C2PA JUMBF and XMP provenance boxes on upload.",
      "Omitting a free public disclosure verification route (/api/verify-ai-disclosure) violates SB 942 even when PNG chunks are embedded.",
      "Relying only on visible corner badges fails SB 1000 latent machine-readable provenance requirements across re-encoded assets.",
    ],
    rows: [
      ["Deployment & Pricing", "$0/mo self-hosted ($19 MIT kit or $0.01/call)", "$1,200-$3,000/month SaaS contract"],
      ["Binary Chunk & Segment Parsing", "PNG iTXt/caBX, JPEG APP11/XMP, WebP RIFF, SVG", "Cloud API upload + asynchronous webhook"],
      ["Pipeline Code Strip Detection", "Detects sharp/canvas/ffmpeg stripping in <5ms", "Not covered in media-only SaaS dashboards"],
      ["CI/CD & Agent Integration", "Zero-dependency Node CLI & stdio MCP server", "API key + SDK lock-in"],
    ],
    faqs: [
      {
        q: "Does California SB 1000 apply to small indie AI image apps?",
        a: "Yes. Passed in September 2026, SB 1000 removed the original 1-million monthly user exemption so public generative AI tools of any size serving California users must embed latent disclosures.",
      },
      {
        q: "What changes on January 1, 2027 under California AB 853?",
        a: "AB 853 requires large online and hosting platforms to preserve embedded AI provenance metadata without stripping it and expose clear disclosure inspection controls to users.",
      },
      {
        q: "What latent metadata formats does TagGuard inspect?",
        a: "TagGuard parses raw PNG chunks (tEXt, iTXt, zTXt, eXIf, caBX), JPEG segments (APP1 Exif/XMP, APP11 JUMBF, COM), WebP RIFF chunks (EXIF, XMP, C2PA), and SVG metadata blocks.",
      },
      {
        q: "What is the civil penalty for non-compliance?",
        a: "California SB 942 and AB 853 authorize civil penalties of up to $5,000 per violation, per day, enforced by the Attorney General and local prosecutors.",
      },
      {
        q: "How fast does TagGuard audit a binary image or repository?",
        a: "TagGuard parses raw image buffers and pipeline source code in under 10ms with zero external binaries or cloud uploads.",
      },
    ],
  },
  {
    slug: "png-jpeg-polyglot-icon-skimmer-detection",
    title: "TagGuard vs WAF Image Proxies: Catching 1px Icon Card Skimmers & Post-IEND Polyglots",
    description:
      "Detect Magecart card skimmers hidden in 1x1 PNG trailing bytes and SVG event handlers before checkout pages ship.",
    summary:
      "Modern Magecart and supply-chain skimmers hide executable JavaScript payloads inside tiny 1x1 pixel tracking icons or append polyglot payloads after a PNG IEND chunk or JPEG EOI (FF D9) marker. Standard MIME-type checks pass these poisoned assets straight into CDN buckets because browsers still render the valid image header.",
    competitor: "Managed WAF & Edge Bot Proxies ($800-$2,500/mo)",
    competitorRule:
      "Choose a managed edge WAF if you need DDoS mitigation, geo-blocking, and automated bot rate limiting across thousands of edge PoPs; choose TagGuard when CI/CD pipelines and upload endpoints need deterministic post-IEND/post-EOI byte inspection and SVG script stripping at zero monthly cost.",
    pitfalls: [
      "Checking only magic bytes (89 50 4E 47) ignores malicious JavaScript appended immediately after the 12-byte PNG IEND chunk.",
      "Serving user-uploaded SVG icons with inline <script> or onload= attributes creates instant stored XSS on checkout pages.",
      "Trusting req.headers['content-type'] instead of inspecting binary headers lets polyglot HTML/JS files pass as avatars.",
    ],
    rows: [
      ["Polyglot Trailing Byte Check", "Exact IEND + JPEG FF D9 offset verification", "Heuristics or disabled on static CDN origins"],
      ["1x1 Pixel Skimmer Flag", "Parses PNG IHDR width/height & flags hidden 1x1 icons", "Treats 1x1 PNGs as benign telemetry"],
      ["SVG XSS / Script Audit", "Blocks <script>, foreignObject, onload=, javascript:", "Often bypassed by encoded SVG entities"],
      ["Price & Latency", "$19 MIT Kit or $0.01 x402 (<5ms local)", "$800+/mo proxy latency"],
    ],
    faqs: [
      {
        q: "How does a card skimmer hide inside a 1px image icon?",
        a: "Attackers craft a valid 1x1 PNG or ICO header followed by an IEND chunk, then append obfuscated JavaScript or a polyglot script payload in trailing bytes that an inline loader evals.",
      },
      {
        q: "Why do standard antivirus and MIME sniffers miss PNG polyglots?",
        a: "Image parsers stop reading at IEND or FF D9, so MIME sniffers classify the file as image/png even when megabytes of script code follow the terminator.",
      },
      {
        q: "Can TagGuard inspect SVG icons for hidden skimmers?",
        a: "Yes. Rule TAG-09 parses SVG markup for <script> tags, inline on*= event attributes, foreignObject HTML embeds, and javascript: URIs.",
      },
      {
        q: "Does TagGuard upload private user images to third-party servers?",
        a: "No. Both the MIT kit and npx CLI run 100% locally in Node.js without external network calls.",
      },
      {
        q: "Can I run TagGuard inside GitHub Actions on PR assets?",
        a: "Yes. Run npx -y github:gewenbo01-debug/tagguard-x402 --scan-dir ./public to fail builds with exit code 2 whenever TAG-08 or TAG-09 triggers.",
      },
    ],
  },
  {
    slug: "iptc-trainedalgorithmicmedia-c2pa-png-itxt-guide",
    title: "TagGuard vs C2PA CLI: Embedding IPTC trainedAlgorithmicMedia in PNG iTXt & JPEG XMP",
    description:
      "Implement standard XMP + IPTC DigitalSourceType trainedAlgorithmicMedia metadata in pure Node.js without Rust toolchains.",
    summary:
      "Many JavaScript and serverless APIs struggle to compile native C2PA Rust bindings inside Vercel, Cloudflare Workers, or AWS Lambda bundles. Embedding valid XMP packets carrying IPTC DigitalSourceType trainedAlgorithmicMedia inside standard PNG iTXt chunks and JPEG APP1 segments delivers immediate machine-readable AI provenance in 45 lines of pure Node.js.",
    competitor: "Native C2PA Rust / C++ Bindings (c2patool)",
    competitorRule:
      "Choose native c2patool if you require full X.509 cryptographic JUMBF signature chains tied to an enterprise PKI root; choose TagGuard when serverless Node.js apps need zero-binary PNG iTXt XMP/IPTC provenance injection and Sharp metadata preservation.",
    pitfalls: [
      "Writing invalid CRC32 checksums on PNG iTXt chunks causes browsers and strict decoders to reject the entire generated image.",
      "Using generic Software tags without the IPTC trainedAlgorithmicMedia URI breaks automated AI-content classifiers.",
      "Calling sharp().resize().toBuffer() without .withMetadata() erases newly injected XMP/IPTC chunks before the response leaves your server.",
    ],
    rows: [
      ["Serverless Bundle Size", "<8 KB pure Node.js ESM (0 native binaries)", "15-45 MB native Rust/WASM binary"],
      ["PNG Chunk Checksum", "Built-in IEEE 802.3 CRC32 iTXt writer", "Full JUMBF box muxer"],
      ["IPTC DigitalSourceType", "Embeds exact iptc.org trainedAlgorithmicMedia URI", "Supported via custom manifest JSON"],
      ["Drop-In Sharp Patch", "Generates exact .withMetadata({ exif, xmp }) config", "Requires separate pipeline wrapping"],
    ],
    faqs: [
      {
        q: "What is the official IPTC DigitalSourceType URI for AI-generated images?",
        a: "IPTC specifies http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia for fully AI-generated assets and compositeWithTrainedAlgorithmicMedia for AI-edited photos.",
      },
      {
        q: "Can pure Node.js insert XMP metadata into a PNG without Sharp or ImageMagick?",
        a: "Yes. PNG stores chunks sequentially with a 4-byte length, 4-byte type (iTXt), payload, and 4-byte CRC32. TagGuard inserts an iTXt XML:com.adobe.xmp chunk right before IEND.",
      },
      {
        q: "Will Sharp preserve my C2PA or XMP metadata after resizing?",
        a: "Only if you explicitly chain .withMetadata() before .png(), .jpeg(), or .webp(). TagGuard rule TAG-04 flags every Sharp call missing .withMetadata().",
      },
      {
        q: "How do I satisfy SB 942 free verification tool rules?",
        a: "Expose a public GET/POST /api/verify-ai-disclosure endpoint that parses uploaded images and returns the embedded provider, model, and timestamp JSON.",
      },
      {
        q: "Does the $19 MIT kit include the pure-Node PNG iTXt injector?",
        a: "Yes. The MIT kit includes inject-png-xmp.mjs with CRC32 verification, Express verification middleware, and GitHub Actions CI gates.",
      },
    ],
  },
  {
    slug: "sharp-ffmpeg-canvas-metadata-stripping-audit",
    title: "How to Prevent Sharp, FFmpeg & HTML Canvas From Stripping AI Provenance Tags",
    description:
      "Stop accidental AB 853 violations caused by Sharp, ImageMagick, FFmpeg, and Canvas stripping EXIF, XMP, and C2PA manifests.",
    summary:
      "Even when upstream diffusion models embed C2PA or XMP tags, downstream thumbnail generators quietly erase them. Sharp drops metadata by default, HTML5 canvas.toDataURL() outputs bare pixel buffers, and FFmpeg workflows with -map_metadata -1 wipe provenance containers—exposing hosting platforms to AB 853 liability starting January 1, 2027.",
    competitor: "Manual Code Review & Ad-Hoc Regex Greps",
    competitorRule:
      "Choose manual security architecture reviews for bespoke video transcoding clusters and custom C++ encoders; choose TagGuard to continuously flag Sharp, Canvas, FFmpeg, and Multer/S3 upload handlers that strip metadata across every PR.",
    pitfalls: [
      "Default sharp(buf).resize(800).webp().toBuffer() strips 100% of EXIF, XMP, and C2PA chunks unless .withMetadata() is passed.",
      "Client-side image compression via canvas.toBlob() strips all provenance headers before files even reach your API.",
      "Cloudflare Polish, Imgix, or S3 Lambda resizers configured with strip=true violate AB 853 platform non-stripping mandates.",
    ],
    rows: [
      ["Sharp Strip Detection", "Flags sharp() calls missing .withMetadata()", "Easy to miss in nested helper utilities"],
      ["FFmpeg / Canvas Audit", "Detects -map_metadata -1 & canvas.toDataURL()", "Requires manual grep across front/back ends"],
      ["Automated Patch Output", "Emits exact Sharp & Express verifier snippets", "Manual remediation notes only"],
      ["Execution Speed", "<5ms across 40+ repo files", "Hours per release cycle"],
    ],
    faqs: [
      {
        q: "Does sharp() keep EXIF or XMP metadata by default?",
        a: "No. Sharp strips all image metadata by default to save bytes unless .withMetadata() or .keepMetadata() is explicitly invoked.",
      },
      {
        q: "Why does HTML5 canvas.toDataURL() break AI transparency compliance?",
        a: "Drawing an image onto an HTML5 canvas renders raw RGBA pixels and discards all PNG chunks or JPEG APP segments, forcing servers to re-inject provenance.",
      },
      {
        q: "What should FFmpeg pipelines use instead of -map_metadata -1?",
        a: "Preserve global provenance tags with -map_metadata 0 or explicitly re-attach C2PA/XMP sidecar tags during final muxing.",
      },
      {
        q: "Does TagGuard check both frontend and backend files?",
        a: "Yes. Running --scan-dir scans .js, .mjs, .ts, .tsx, .py, .go, and image files under ./public or ./src in one command.",
      },
      {
        q: "How much does the TagGuard API cost per scan?",
        a: "Interactive browser scans and calibrated samples are free; programmatic x402 API calls cost $0.01 USDC on Base, or $19 once for the self-hosted MIT kit.",
      },
    ],
  },
  {
    slug: "mcp-ai-media-provenance-verification-workflow",
    title: "Adding Real-Time C2PA & Polyglot Image Audits to Claude & Cursor via MCP",
    description:
      "Connect TagGuard Streamable HTTP MCP or stdio CLI to inspect generated images and upload routes before deployment.",
    summary:
      "AI coding agents frequently scaffold Sharp upload pipelines, S3 resizers, and SVG icon components without provenance preservation or binary validation. Connecting TagGuard via Streamable HTTP MCP or zero-network stdio lets Claude Code and Cursor audit both source code and binary image buffers in a single tool call.",
    competitor: "Custom In-House Compliance Scripts ($4,000+ eng time)",
    competitorRule:
      "Choose custom in-house tooling when you need proprietary enterprise DAM database integrations and internal legal ticketing webhooks; choose TagGuard MCP when you want standardized read-only provenance and polyglot checks live in 10 seconds.",
    pitfalls: [
      "Coding agents omit .withMetadata() and public /verify routes because compliance constraints aren't enforced at build time.",
      "Embedding third-party SVG icons from unverified sources without scanning for <script> or trailing polyglot bytes introduces checkout XSS.",
      "Shipping MCP tools without readOnlyHint annotations triggers manual permission prompts on every inspection.",
    ],
    rows: [
      ["MCP Transport Modes", "Streamable HTTP (/mcp) + local stdio CLI", "Custom wrapper scripts required"],
      ["Tool Safety Annotations", "100% readOnlyHint: true, destructiveHint: false", "Unannotated custom scripts"],
      ["Binary + Code Coverage", "PNG/JPEG/WebP/SVG buffers + Sharp/FFmpeg code", "Usually split across multiple tools"],
      ["Setup Time", "10 seconds via npx or URL", "Days of boilerplate + maintenance"],
    ],
    faqs: [
      {
        q: "Can TagGuard run locally via stdio without sending images over the network?",
        a: "Yes. Run npx -y github:gewenbo01-debug/tagguard-x402 --stdio to execute all binary and pipeline audits locally on your machine.",
      },
      {
        q: "Are TagGuard MCP tools marked read-only?",
        a: "Yes. All four tools carry readOnlyHint: true, destructiveHint: false, and idempotentHint: true annotations.",
      },
      {
        q: "Can AI agents pay per audit automatically via x402?",
        a: "Yes. POST /api/tag/audit, /api/tag/inject-plan, /api/tag/tco, and GET /api/tag/fixtures support x402 v2 Base USDC micropayments at $0.01 per call.",
      },
      {
        q: "What happens if an agent passes a private IP URL to audit?",
        a: "TagGuard enforces strict SSRF DNS and IPv4/IPv6 private-range blocking before any outbound HTTP fetch occurs.",
      },
      {
        q: "How do I upgrade from a single-tool kit to all 120 kits?",
        a: "Visit Sovereign AI Hub to unlock the $9 Top-5 Starter Pack or the $59 All-120-Kit Bundle across 122 live Psyverse tools.",
      },
    ],
  },
];
