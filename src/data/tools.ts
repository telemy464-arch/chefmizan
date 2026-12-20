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

export const INITIAL_DIGITAL_TOOLS: DigitalTool[] = [];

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
