export type ToolMode = "online" | "download" | "both";

export type OnlineToolKey =
  | "image-compressor"
  | "qr-generator"
  | "youtube-thumbnail"
  | "word-counter"
  | "password-generator"
  | "json-encoder";

export type ToolCategory =
  | "Image & Media"
  | "Creator & YouTube"
  | "Utilities"
  | "Developer"
  | "Software & Apps"
  | "Templates & PDFs"
  | "AI & Prompts";

export interface DigitalTool {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  mode: ToolMode;
  onlineToolKey?: OnlineToolKey;
  category: ToolCategory;
  version: string;
  fileSize?: string;
  fileFormat?: string;
  platform: string;
  downloadUrl?: string;
  downloadFileName?: string;
  externalUrl?: string;
  pricing: "free" | "paid";
  priceLabel?: string;
  buyUrl?: string;
  thumbnail: string;
  downloads: number;
  featured?: boolean;
  publishedAt: string;
  highlights: string[];
  isCustom?: boolean;
}

export const TOOL_CATEGORIES: ("All" | ToolCategory)[] = [
  "All",
  "Image & Media",
  "Creator & YouTube",
  "Utilities",
  "Developer",
  "Software & Apps",
  "Templates & PDFs",
  "AI & Prompts",
];

export const TOOLS_STORAGE_KEY = "portal_digital_tools_v1";
export const TOOLS_DOWNLOAD_COUNTS_KEY = "portal_digital_tool_counts_v1";

/**
 * Converts common cloud sharing links (Google Drive, Dropbox) into direct download URLs.
 */
export function normalizeDownloadUrl(rawUrl: string): string {
  const url = rawUrl.trim();
  if (!url) return "";

  // Google Drive: https://drive.google.com/file/d/FILE_ID/view?...
  const gdriveFileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (gdriveFileMatch && gdriveFileMatch[1]) {
    return `https://drive.google.com/uc?export=download&id=${gdriveFileMatch[1]}`;
  }

  // Google Drive: https://drive.google.com/open?id=FILE_ID
  const gdriveOpenMatch = url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
  if (gdriveOpenMatch && gdriveOpenMatch[1]) {
    return `https://drive.google.com/uc?export=download&id=${gdriveOpenMatch[1]}`;
  }

  // Dropbox: convert ?dl=0 to ?dl=1
  if (url.includes("dropbox.com") && url.includes("dl=0")) {
    return url.replace("dl=0", "dl=1");
  }

  return url;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  const units = ["B", "KB", "MB", "GB"];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export const INITIAL_DIGITAL_TOOLS: DigitalTool[] = [
  // === ONLINE INTERACTIVE TOOLS ===
  {
    id: "tool-image-compressor",
    slug: "image-compressor",
    name: "Smart Image Compressor & Converter",
    tagline: "Shrink JPG, PNG & WebP files up to 85% directly in your browser.",
    description:
      "Optimize heavy photos and thumbnails for websites, YouTube, and blogs without losing crisp visual clarity. Runs 100% locally inside your browser—your images are never uploaded to any external server.",
    mode: "online",
    onlineToolKey: "image-compressor",
    category: "Image & Media",
    version: "v2.0",
    fileSize: "Online • Instant",
    fileFormat: "Web App",
    platform: "Browser (PC & Mobile)",
    pricing: "free",
    priceLabel: "Free",
    thumbnail:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    downloads: 1840,
    featured: true,
    publishedAt: "Live Tool",
    highlights: [
      "Convert between WebP, JPEG, and PNG formats",
      "Real-time quality slider & optional max-width resize",
      "Live before/after size savings comparison",
      "100% private client-side processing",
    ],
  },
  {
    id: "tool-youtube-thumbnail",
    slug: "youtube-thumbnail-downloader",
    name: "YouTube Thumbnail Grabber HD",
    tagline: "Extract MaxRes 1280×720, SD & HQ thumbnails from any video or Short.",
    description:
      "Paste any YouTube video URL, Shorts link, or 11-character video ID to preview and download full-resolution thumbnails instantly. Built for creators, editors, and researchers.",
    mode: "online",
    onlineToolKey: "youtube-thumbnail",
    category: "Creator & YouTube",
    version: "v1.5",
    fileSize: "Online • Instant",
    fileFormat: "Web App",
    platform: "Browser (All Devices)",
    pricing: "free",
    priceLabel: "Free",
    thumbnail:
      "https://images.unsplash.com/photo-1611162616475-46b635cb6868?auto=format&fit=crop&w=800&q=80",
    downloads: 2490,
    featured: true,
    publishedAt: "Live Tool",
    highlights: [
      "Supports standard YouTube links, Shorts, and youtu.be URLs",
      "Downloads MaxRes (1280×720), SD (640×480), and HQ (480×360)",
      "One-click direct image URL copy & download",
      "Zero watermarks, unlimited uses",
    ],
  },
  {
    id: "tool-qr-generator",
    slug: "qr-code-studio",
    name: "Custom QR Code Studio",
    tagline: "Create scannable high-DPI QR codes for URLs, WhatsApp, Wi-Fi & text.",
    description:
      "Design crisp, print-ready PNG QR codes with custom foreground/background colors and resolution scaling. Ideal for business cards, digital menus, YouTube links, and event flyers.",
    mode: "online",
    onlineToolKey: "qr-generator",
    category: "Utilities",
    version: "v1.4",
    fileSize: "Online • Instant",
    fileFormat: "Web App",
    platform: "Browser (All Devices)",
    pricing: "free",
    priceLabel: "Free",
    thumbnail:
      "https://images.unsplash.com/photo-1595079676339-1534801ad6cf?auto=format&fit=crop&w=800&q=80",
    downloads: 1320,
    featured: true,
    publishedAt: "Live Tool",
    highlights: [
      "Custom foreground & background hex color picker",
      "Adjustable export size up to 1024×1024 px",
      "Instant PNG download with clean quiet-zone margin",
      "Works offline inside your browser",
    ],
  },
  {
    id: "tool-word-counter",
    slug: "word-seo-counter",
    name: "Word, SEO & Case Studio",
    tagline: "Live word count, reading time, speaking time & instant text case tools.",
    description:
      "Analyze scripts, blog drafts, and YouTube descriptions in real time. Check exact character limits, sentence density, estimated narration duration, and transform text casing in one click.",
    mode: "online",
    onlineToolKey: "word-counter",
    category: "Creator & YouTube",
    version: "v1.2",
    fileSize: "Online • Instant",
    fileFormat: "Web App",
    platform: "Browser (All Devices)",
    pricing: "free",
    priceLabel: "Free",
    thumbnail:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80",
    downloads: 960,
    publishedAt: "Live Tool",
    highlights: [
      "Accurate word, character, sentence & paragraph telemetry",
      "Reading speed (225 WPM) & YouTube narration time (145 WPM)",
      "One-click UPPERCASE, lowercase, Title Case & space cleaner",
      "Instant clipboard copy",
    ],
  },
  {
    id: "tool-password-generator",
    slug: "password-security-generator",
    name: "Cryptographic Password & Key Generator",
    tagline: "Generate unbreakable random passwords and API keys using Web Crypto.",
    description:
      "Uses your browser's native crypto.getRandomValues() engine to generate high-entropy passwords, admin PINs, and secret tokens with real-time entropy scoring.",
    mode: "online",
    onlineToolKey: "password-generator",
    category: "Utilities",
    version: "v1.1",
    fileSize: "Online • Instant",
    fileFormat: "Web App",
    platform: "Browser (All Devices)",
    pricing: "free",
    priceLabel: "Free",
    thumbnail:
      "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=800&q=80",
    downloads: 810,
    publishedAt: "Live Tool",
    highlights: [
      "Powered by browser Web Crypto CSPRNG",
      "Customizable length (8–64 chars) & character sets",
      "Batch-generate 5 strong keys at once",
      "Zero network calls or logging",
    ],
  },
  {
    id: "tool-json-encoder",
    slug: "json-base64-toolkit",
    name: "JSON Formatter & Base64 / URL Toolkit",
    tagline: "Beautify, minify, validate JSON and encode/decode Base64 & URLs.",
    description:
      "Essential developer swiss-army knife for inspecting API payloads, fixing malformed JSON with clear error locations, and encoding UTF-8 Base64 or query strings cleanly.",
    mode: "online",
    onlineToolKey: "json-encoder",
    category: "Developer",
    version: "v1.3",
    fileSize: "Online • Instant",
    fileFormat: "Web App",
    platform: "Browser (All Devices)",
    pricing: "free",
    priceLabel: "Free",
    thumbnail:
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80",
    downloads: 740,
    publishedAt: "Live Tool",
    highlights: [
      "Pretty-print (2 or 4 spaces) & 1-click minify JSON",
      "Instant syntax validation with error diagnostics",
      "UTF-8 safe Base64 & URL encoder/decoder",
      "Fast keyboard-friendly editor",
    ],
  },

  // === DOWNLOADABLE DIGITAL TOOLS & PACKS ===
  {
    id: "dl-youtube-creator-kit",
    slug: "youtube-documentary-creator-kit",
    name: "YouTube Documentary & Shorts Script Kit",
    tagline: "Proven 60s retention blueprint, long-form outline & SEO publish checklist.",
    description:
      "Download the exact editorial structure used to craft high-retention documentary Shorts and deep-dive geopolitical videos. Includes visual hook formulas, pacing timestamps, thumbnail rules, and a pre-publish SEO checklist.",
    mode: "download",
    category: "Templates & PDFs",
    version: "v1.2",
    fileSize: "3.2 KB",
    fileFormat: "TXT Template",
    platform: "Windows / Mac / Mobile",
    downloadUrl: "/downloads/youtube-creator-script-kit.txt",
    downloadFileName: "youtube-creator-script-kit.txt",
    pricing: "free",
    priceLabel: "Free",
    thumbnail:
      "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80",
    downloads: 615,
    featured: true,
    publishedAt: "Updated 2026",
    highlights: [
      "60-second viral Shorts retention blueprint",
      "8–12 min documentary 5-chapter script framework",
      "High-CTR title & thumbnail checklist",
      "Ready to open in Notion, Google Docs, or Notepad",
    ],
  },
  {
    id: "dl-ai-prompt-pack",
    slug: "ai-research-productivity-prompts",
    name: "AI Research, SEO & Productivity Prompt Pack",
    tagline: "Ready-to-paste structured prompts for research, writing, coding & growth.",
    description:
      "A curated collection of battle-tested AI prompts tailored for researchers, content creators, developers, and digital product builders. Works seamlessly with Gemini, ChatGPT, and Claude.",
    mode: "download",
    category: "AI & Prompts",
    version: "v2.0",
    fileSize: "4.1 KB",
    fileFormat: "TXT Pack",
    platform: "All Platforms",
    downloadUrl: "/downloads/ai-prompts-productivity-pack.txt",
    downloadFileName: "ai-prompts-productivity-pack.txt",
    pricing: "free",
    priceLabel: "Free",
    thumbnail:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80",
    downloads: 1120,
    featured: true,
    publishedAt: "Updated 2026",
    highlights: [
      "Deep research & chronological timeline prompts",
      "SEO outline & viral hook rewriter templates",
      "Code debugging & landing page audit prompts",
      "7-day content repurposing workflow",
    ],
  },
  {
    id: "dl-seo-launch-checklist",
    slug: "website-seo-launch-checklist",
    name: "Website & Digital Product Launch Checklist",
    tagline: "Importable Excel / Google Sheets CSV covering SEO, speed & monetization.",
    description:
      "Never miss a critical step when launching a website or digital tool. Open this structured CSV directly in Excel, Google Sheets, or Notion to track technical SEO, image optimization, security, and launch promotion.",
    mode: "download",
    category: "Templates & PDFs",
    version: "v1.0",
    fileSize: "1.8 KB",
    fileFormat: "CSV / Excel",
    platform: "Excel / Google Sheets / Notion",
    downloadUrl: "/downloads/website-seo-launch-checklist.csv",
    downloadFileName: "website-seo-launch-checklist.csv",
    pricing: "free",
    priceLabel: "Free",
    thumbnail:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
    downloads: 485,
    publishedAt: "Updated 2026",
    highlights: [
      "12 high-impact pre-launch verification tasks",
      "Priority & status columns pre-formatted for spreadsheets",
      "Covers Core Web Vitals, Sitemaps, Security & Monetization",
      "Instant 1-click download",
    ],
  },
];

export function loadMergedTools(): DigitalTool[] {
  if (typeof window === "undefined") return INITIAL_DIGITAL_TOOLS;
  try {
    const rawCustom = localStorage.getItem(TOOLS_STORAGE_KEY);
    const customTools: DigitalTool[] = rawCustom ? JSON.parse(rawCustom) : [];
    const countsRaw = localStorage.getItem(TOOLS_DOWNLOAD_COUNTS_KEY);
    const extraCounts: Record<string, number> = countsRaw ? JSON.parse(countsRaw) : {};

    // Deduplicate by id (custom overrides built-in if same id)
    const customIds = new Set(customTools.map((t) => t.id));
    const merged = [
      ...customTools,
      ...INITIAL_DIGITAL_TOOLS.filter((t) => !customIds.has(t.id)),
    ];

    return merged.map((tool) => ({
      ...tool,
      downloads: tool.downloads + (extraCounts[tool.id] || 0),
    }));
  } catch {
    return INITIAL_DIGITAL_TOOLS;
  }
}

export function incrementToolDownloadCount(toolId: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(TOOLS_DOWNLOAD_COUNTS_KEY);
    const map: Record<string, number> = raw ? JSON.parse(raw) : {};
    map[toolId] = (map[toolId] || 0) + 1;
    localStorage.setItem(TOOLS_DOWNLOAD_COUNTS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}
