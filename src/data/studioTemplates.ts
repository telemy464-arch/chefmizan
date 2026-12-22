export type SceneTemplateType =
  | "hero-title"
  | "kinetic-text"
  | "stat-counter"
  | "feature-cards"
  | "bar-chart"
  | "comparison"
  | "checklist"
  | "quote-spotlight"
  | "timeline-steps"
  | "cta-outro";

export type AspectRatio = "16:9" | "9:16" | "1:1";

export interface StudioScene {
  id: string;
  template: SceneTemplateType;
  duration: number; // seconds
  badge?: string;
  headline: string;
  subtitle?: string;
  statValue?: string;
  statLabel?: string;
  items?: string[];
  leftTitle?: string;
  rightTitle?: string;
  chartData?: { label: string; value: number }[];
  ctaText?: string;
}

export interface StudioTheme {
  id: string;
  name: string;
  bgStart: string;
  bgEnd: string;
  surface: string;
  surfaceBorder: string;
  primary: string;
  secondary: string;
  textPrimary: string;
  textMuted: string;
  gridColor: string;
  isLight?: boolean;
}

export const STUDIO_THEMES: StudioTheme[] = [
  {
    id: "crimson-studio",
    name: "Crimson Studio",
    bgStart: "#070b14",
    bgEnd: "#170c1c",
    surface: "rgba(15, 23, 42, 0.85)",
    surfaceBorder: "rgba(244, 63, 94, 0.35)",
    primary: "#f43f5e",
    secondary: "#38bdf8",
    textPrimary: "#f8fafc",
    textMuted: "#94a3b8",
    gridColor: "rgba(255, 255, 255, 0.04)",
  },
  {
    id: "midnight-saas",
    name: "Midnight SaaS",
    bgStart: "#050816",
    bgEnd: "#0f172a",
    surface: "rgba(17, 24, 39, 0.85)",
    surfaceBorder: "rgba(56, 189, 248, 0.35)",
    primary: "#38bdf8",
    secondary: "#34d399",
    textPrimary: "#f8fafc",
    textMuted: "#94a3b8",
    gridColor: "rgba(56, 189, 248, 0.05)",
  },
  {
    id: "victory-bd",
    name: "লাল-সবুজ (Victory)",
    bgStart: "#031a12",
    bgEnd: "#072e20",
    surface: "rgba(6, 44, 31, 0.86)",
    surfaceBorder: "rgba(239, 68, 68, 0.45)",
    primary: "#ef4444",
    secondary: "#10b981",
    textPrimary: "#f8fafc",
    textMuted: "#a7f3d0",
    gridColor: "rgba(16, 185, 129, 0.07)",
  },
  {
    id: "emerald-fintech",
    name: "Emerald Fintech",
    bgStart: "#04120e",
    bgEnd: "#0b241d",
    surface: "rgba(10, 31, 25, 0.88)",
    surfaceBorder: "rgba(16, 185, 129, 0.38)",
    primary: "#10b981",
    secondary: "#fbbf24",
    textPrimary: "#ecfdf5",
    textMuted: "#9ca3af",
    gridColor: "rgba(16, 185, 129, 0.06)",
  },
  {
    id: "cyber-amber",
    name: "Gold & Obsidian",
    bgStart: "#0a0a0c",
    bgEnd: "#1c1509",
    surface: "rgba(24, 24, 27, 0.88)",
    surfaceBorder: "rgba(245, 158, 11, 0.4)",
    primary: "#f59e0b",
    secondary: "#fb7185",
    textPrimary: "#fefce8",
    textMuted: "#a1a1aa",
    gridColor: "rgba(245, 158, 11, 0.05)",
  },
  {
    id: "clean-light",
    name: "Clean Light SaaS",
    bgStart: "#f8fafc",
    bgEnd: "#e2e8f0",
    surface: "rgba(255, 255, 255, 0.92)",
    surfaceBorder: "rgba(15, 23, 42, 0.12)",
    primary: "#e11d48",
    secondary: "#0284c7",
    textPrimary: "#0f172a",
    textMuted: "#475569",
    gridColor: "rgba(15, 23, 42, 0.05)",
    isLight: true,
  },
];

export interface TemplateMeta {
  id: SceneTemplateType;
  label: string;
  shortDesc: string;
}

export const TEMPLATE_CATALOG: TemplateMeta[] = [
  { id: "hero-title", label: "Hero Title Reveal", shortDesc: "Cinematic SaaS opener with badge & kinetic headline" },
  { id: "kinetic-text", label: "Kinetic Typography", shortDesc: "Word-by-word punchy animated text highlight" },
  { id: "stat-counter", label: "Animated Stat Counter", shortDesc: "Big live-counting metric with growth pill" },
  { id: "feature-cards", label: "3-Card Feature Bento", shortDesc: "Staggered glass cards for key highlights" },
  { id: "bar-chart", label: "Data Bar Chart", shortDesc: "Smoothly growing analytics comparison bars" },
  { id: "comparison", label: "Before vs After Split", shortDesc: "Two-column contrast panel for problem/solution" },
  { id: "checklist", label: "Animated Checklist", shortDesc: "Sequential check-off list for steps or benefits" },
  { id: "quote-spotlight", label: "Quote Spotlight", shortDesc: "Editorial callout card with glowing accent rail" },
  { id: "timeline-steps", label: "3-Step Process Flow", shortDesc: "Connected numbered milestone timeline" },
  { id: "cta-outro", label: "Viral CTA Outro", shortDesc: "Pulsing subscribe/visit call-to-action closing" },
];

export const ASPECT_DIMENSIONS: Record<AspectRatio, { width: number; height: number; label: string }> = {
  "16:9": { width: 1280, height: 720, label: "16:9 YouTube HD" },
  "9:16": { width: 720, height: 1280, label: "9:16 Reels / Shorts" },
  "1:1": { width: 1080, height: 1080, label: "1:1 Square Feed" },
};

export const SAMPLE_SCRIPTS = {
  bn: `মাত্র ১ মিনিটে বানান প্রফেশনাল মোশন গ্রাফিক্স ভিডিও!
আগে একটি এক্সপ্লেইনার ভিডিও বানাতে ঘণ্টার পর ঘণ্টা এডিটিং করতে হতো।
এখন শুধু আপনার স্ক্রিপ্ট আর ভয়েস দিন — AI নিজেই বানাবে সব অ্যানিমেটেড সিন।
১০০% ফ্রি, কোনো ওয়াটারমার্ক নেই, আর সরাসরি ব্রাউজার থেকেই HD ভিডিও ডাউনলোড!
কী কী থাকছে? ১০টি প্রিমিয়াম টেমপ্লেট, বাংলা ও ইংরেজি ফন্ট সাপোর্ট, এবং লাইভ টাইমলাইন সিঙ্ক।
আজই ট্রাই করুন Chef Mizan AI Video Studio — আর কন্টেন্ট বানান ১০ গুণ দ্রুত!`,
  en: `Turn Any Script Into Studio-Grade Motion Graphics in Seconds!
Traditional video editing takes 5+ hours of keyframing and expensive software.
With AI Video Studio, just paste your script and upload your voiceover.
Choose from 10 animated SaaS templates: Stat Counters, Bar Charts, Checklists, and Kinetic Text.
Sync every scene on the live timeline and export HD video directly from your browser — 100% Free!
Start creating high-retention YouTube Shorts and explainers today at chefmizan.cyou!`,
};

export const DEFAULT_INITIAL_SCENES: StudioScene[] = [
  {
    id: "scene-init-1",
    template: "hero-title",
    duration: 4.5,
    badge: "AI MOTION STUDIO • 100% FREE",
    headline: "স্ক্রিপ্ট থেকে প্রফেশনাল মোশন গ্রাফিক্স ভিডিও",
    subtitle: "শুধু লেখা আর ভয়েস দিন — ব্রাউজারেই তৈরি হবে অ্যানিমেটেড এক্সপ্লেইনার!",
  },
  {
    id: "scene-init-2",
    template: "stat-counter",
    duration: 4.0,
    badge: "SPEED BOOST",
    headline: "কন্টেন্ট তৈরি হবে ১০ গুণ দ্রুত",
    statValue: "10x",
    statLabel: "দ্রুত ভিডিও প্রোডাকশন • কোনো এডিটিং অভিজ্ঞতা ছাড়াই",
  },
  {
    id: "scene-init-3",
    template: "feature-cards",
    duration: 5.0,
    badge: "PREMIUM TEMPLATES",
    headline: "এক স্টুডিওতেই সব স্মার্ট ফিচার",
    items: [
      "১০+ অ্যানিমেটেড SaaS টেমপ্লেট",
      "Cloudflare ফ্রি AI সিন জেনারেটর",
      "সরাসরি ব্রাউজার থেকে ভিডিও ডাউনলোড",
    ],
  },
  {
    id: "scene-init-4",
    template: "cta-outro",
    duration: 4.0,
    badge: "START NOW",
    headline: "আজই আপনার প্রথম ভিডিও বানান!",
    subtitle: "Chef Mizan • AI Video SaaS Studio",
    ctaText: "chefmizan.cyou",
  },
];

/**
 * Built-in zero-key smart parser that turns any Bengali or English script into
 * varied, balanced animated SaaS motion graphics scenes immediately.
 */
export function autoGenerateScenesFromScript(
  script: string,
  totalAudioDuration?: number
): StudioScene[] {
  const rawLines = script
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const chunks: string[] = [];
  for (const line of rawLines) {
    if (line.length > 140) {
      const sentences = line.split(/(?<=[.!?।])\s+/).filter(Boolean);
      chunks.push(...sentences);
    } else {
      chunks.push(line);
    }
  }

  if (chunks.length === 0) return DEFAULT_INITIAL_SCENES;

  const middleTemplates: SceneTemplateType[] = [
    "kinetic-text",
    "stat-counter",
    "feature-cards",
    "comparison",
    "bar-chart",
    "checklist",
    "timeline-steps",
    "quote-spotlight",
  ];

  const scenes: StudioScene[] = chunks.map((text, idx) => {
    const id = `scene-${Date.now()}-${idx}`;
    const isFirst = idx === 0;
    const isLast = idx === chunks.length - 1 && chunks.length > 1;

    // Detect numbers for stat-counter
    const numMatch = text.match(/(\d+(?:\.\d+)?\s*(?:%|x|X|K|M|B|\+|গুণ|লাখ|কোটি|মিনিট)?)/);

    let template: SceneTemplateType = "kinetic-text";
    if (isFirst) {
      template = "hero-title";
    } else if (isLast) {
      template = "cta-outro";
    } else if (numMatch && idx % 2 === 1) {
      template = "stat-counter";
    } else {
      template = middleTemplates[(idx - 1) % middleTemplates.length];
    }

    const baseDuration = Math.max(3.2, Math.min(7.5, Math.round((text.split(/\s+/).length / 2.6 + 1.8) * 10) / 10));

    // Split text into headline & subtitle if comma/dash/colon exists
    const splitParts = text.split(/[—–:|]/).map((s) => s.trim()).filter(Boolean);
    const headline = splitParts[0] || text;
    const subtitle = splitParts.slice(1).join(" • ") || undefined;

    if (template === "stat-counter") {
      return {
        id,
        template,
        duration: baseDuration,
        badge: "KEY METRIC",
        headline,
        statValue: numMatch ? numMatch[1].trim() : "100%",
        statLabel: subtitle || text,
      };
    }

    if (template === "feature-cards" || template === "checklist" || template === "timeline-steps") {
      const commaItems = text
        .split(/[,،•;]/)
        .map((s) => s.trim())
        .filter((s) => s.length > 2);
      return {
        id,
        template,
        duration: baseDuration,
        badge:
          template === "checklist"
            ? "CHECKLIST"
            : template === "timeline-steps"
              ? "WORKFLOW"
              : "HIGHLIGHTS",
        headline: commaItems.length >= 2 ? commaItems[0] : headline,
        items:
          commaItems.length >= 2
            ? commaItems.slice(0, 3)
            : [headline, subtitle || "Fast & Automated", "Studio Quality Output"],
      };
    }

    if (template === "bar-chart") {
      return {
        id,
        template,
        duration: baseDuration,
        badge: "GROWTH ANALYTICS",
        headline,
        subtitle,
        chartData: [
          { label: "Manual", value: 25 },
          { label: "Basic", value: 55 },
          { label: "AI Studio", value: 96 },
        ],
      };
    }

    if (template === "comparison") {
      return {
        id,
        template,
        duration: baseDuration,
        badge: "BEFORE VS AFTER",
        headline,
        leftTitle: "Traditional Way",
        rightTitle: "With AI Studio",
        items: [subtitle || "Hours of manual editing", "Instant 1-click motion graphics"],
      };
    }

    if (template === "cta-outro") {
      return {
        id,
        template,
        duration: Math.max(3.5, baseDuration),
        badge: "GET STARTED FREE",
        headline,
        subtitle: subtitle || "Create Unlimited Animated Videos",
        ctaText: "chefmizan.cyou",
      };
    }

    return {
      id,
      template,
      duration: baseDuration,
      badge: isFirst ? "FEATURED STORY" : `SCENE 0${idx + 1}`,
      headline,
      subtitle,
    };
  });

  // If user uploaded voiceover audio, proportionally scale scene durations to match audio length!
  if (totalAudioDuration && totalAudioDuration > 2) {
    const currentTotal = scenes.reduce((acc, s) => acc + s.duration, 0);
    if (currentTotal > 0) {
      const ratio = totalAudioDuration / currentTotal;
      return scenes.map((s) => ({
        ...s,
        duration: Math.max(1.5, Math.round(s.duration * ratio * 10) / 10),
      }));
    }
  }

  return scenes;
}
