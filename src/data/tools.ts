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
  tutorialVideoUrl?: string;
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

export interface ParsedTutorialVideo {
  platform: "youtube" | "facebook" | "other";
  embedUrl: string | null;
  originalUrl: string;
}

/**
 * Parses a YouTube, Facebook, or general tutorial URL into an embeddable iframe URL when supported.
 */
export function parseTutorialVideo(rawUrl?: string): ParsedTutorialVideo | null {
  const url = (rawUrl || "").trim();
  if (!url) return null;

  // YouTube (watch, shorts, youtu.be, embed, or 11-char ID)
  if (/^[a-zA-Z0-9_-]{11}$/.test(url)) {
    return {
      platform: "youtube",
      embedUrl: `https://www.youtube.com/embed/${url}`,
      originalUrl: `https://www.youtube.com/watch?v=${url}`,
    };
  }

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      platform: "youtube",
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}`,
      originalUrl: url,
    };
  }

  // Facebook (videos, watch, reel, share/v, fb.watch)
  if (/(?:facebook\.com|fb\.watch)/i.test(url)) {
    return {
      platform: "facebook",
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&width=560`,
      originalUrl: url,
    };
  }

  return {
    platform: "other",
    embedUrl: null,
    originalUrl: url,
  };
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
