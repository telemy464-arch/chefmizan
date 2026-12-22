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

export type AnimationPace = "standard" | "energetic" | "caption-focus";

export interface StudioScene {
  id: string;
  template: SceneTemplateType;
  altTemplate?: SceneTemplateType;
  codexId?: string;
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
  imageUrl?: string;
  showMainAnimation?: boolean;
  spokenWords?: { index: number; start: number; end: number; word: string }[];
}

export interface StudioTheme {
  id: string;
  name: string;
  englishName: string;
  description: string;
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
  previewStat?: string;
  previewTitle: string;
  previewSubtitle: string;
  previewPill: string;
  visualStyle:
    | "bold-kinetic"
    | "cinematic-3d"
    | "clean-explainer"
    | "pro-emerald"
    | "tech-launch"
    | "victory-bd"
    | "warm-paper"
    | "classic-motion";
}

export const STUDIO_THEMES: StudioTheme[] = [
  {
    id: "bold-kinetic",
    name: "বোল্ড কাইনেটিক",
    englishName: "Bold Kinetic",
    description: "বোল্ড টাইপোগ্রাফি, দ্রুত গ্রিড কার্ড, প্রতি সিনে চমৎকার নতুন অ্যানিমেশন, বড় সংখ্যা",
    bgStart: "#142157",
    bgEnd: "#3148a3",
    surface: "rgba(15, 23, 66, 0.72)",
    surfaceBorder: "rgba(250, 204, 21, 0.45)",
    primary: "#facc15",
    secondary: "#60a5fa",
    textPrimary: "#ffffff",
    textMuted: "#cbd5e1",
    gridColor: "rgba(255, 255, 255, 0.06)",
    previewStat: "৯৫%",
    previewTitle: "মানুষ উঠেই ফোন ধরে",
    previewSubtitle: "হাই-রিটেনশন কাইনেটিক স্টাইল",
    previewPill: "বোল্ড স্টাইল",
    visualStyle: "bold-kinetic",
  },
  {
    id: "cinematic-3d",
    name: "সিনেমাটিক থ্রিডি",
    englishName: "Cinematic 3D",
    description: "গাঢ় নীল সিনেমার লুক, থ্রিডিতে দাঁড়িয়ে ওঠা সিন, মাঝখানে গ্লোব ও হাইলাইট ব্যাজ",
    bgStart: "#121024",
    bgEnd: "#251f47",
    surface: "rgba(24, 20, 52, 0.84)",
    surfaceBorder: "rgba(129, 140, 248, 0.45)",
    primary: "#818cf8",
    secondary: "#38bdf8",
    textPrimary: "#f8fafc",
    textMuted: "#a5b4fc",
    gridColor: "rgba(129, 140, 248, 0.08)",
    previewStat: "3D",
    previewTitle: "গ্লোবাল ম্যাপ ও থ্রিডি সিন",
    previewSubtitle: "ডকুমেন্টারি ও জিওপলিটিক্স লুক",
    previewPill: "সিনেমাটিক",
    visualStyle: "cinematic-3d",
  },
  {
    id: "clean-explainer",
    name: "ক্লিন এক্সপ্লেইনার",
    englishName: "Clean Explainer",
    description: "সাদা পেজ, উপরে হেডিং, মাঝে স্মার্ট কার্ড/মডেল উঠবে, নিচে স্পষ্ট বাংলা সাবটাইটেল",
    bgStart: "#ffffff",
    bgEnd: "#f1f5f9",
    surface: "rgba(255, 255, 255, 0.96)",
    surfaceBorder: "rgba(15, 23, 42, 0.14)",
    primary: "#2563eb",
    secondary: "#0f172a",
    textPrimary: "#0f172a",
    textMuted: "#475569",
    gridColor: "rgba(15, 23, 42, 0.05)",
    isLight: true,
    previewTitle: "তুমি চ্যাটজিপিটিকে বলো",
    previewSubtitle: "SaaS ও টিউটোরিয়াল এক্সপ্লেইনার",
    previewPill: "ক্লিন হোয়াইট",
    visualStyle: "clean-explainer",
  },
  {
    id: "pro-emerald",
    name: "শেফ মিজান প্রো",
    englishName: "Chef Mizan Pro",
    description: "আমাদের নিজস্ব প্রিমিয়াম লুক: রাতের সবুজে লাইম-ইয়েলো আলো, গ্লাস কার্ড ও স্মার্ট মোশন",
    bgStart: "#05140f",
    bgEnd: "#0d2b20",
    surface: "rgba(10, 34, 26, 0.88)",
    surfaceBorder: "rgba(212, 232, 42, 0.42)",
    primary: "#d4e82a",
    secondary: "#34d399",
    textPrimary: "#f8fafc",
    textMuted: "#94b8aa",
    gridColor: "rgba(212, 232, 42, 0.06)",
    previewTitle: "স্ক্রিপ্ট দাও। অ্যানিমেটেড ভিডিও নাও।",
    previewSubtitle: "প্রিমিয়াম স্টুডিও সিগনেচার থিম",
    previewPill: "ফ্রি প্রো",
    visualStyle: "pro-emerald",
  },
  {
    id: "tech-launch",
    name: "টেক লঞ্চ",
    englishName: "Tech Launch",
    description: "টুল আর প্রোডাক্ট লঞ্চের লুক: প্রতিটি সিনে নতুন রঙ, জ্বলজ্বলে সার্চ বার ও স্মার্ট কার্ড",
    bgStart: "#1a0b12",
    bgEnd: "#4c1d2e",
    surface: "rgba(38, 14, 24, 0.84)",
    surfaceBorder: "rgba(251, 113, 133, 0.45)",
    primary: "#fb7185",
    secondary: "#fbbf24",
    textPrimary: "#fff1f2",
    textMuted: "#fda4af",
    gridColor: "rgba(251, 113, 133, 0.07)",
    previewTitle: "শুধু একটি লাইন লেখো...",
    previewSubtitle: "অ্যাপ ও AI টুল প্রোমোশন লুক",
    previewPill: "টেক প্রোমো",
    visualStyle: "tech-launch",
  },
  {
    id: "victory-bd",
    name: "বিজয় দিবস",
    englishName: "Victory BD",
    description: "লাল-সবুজের বিজয় দিবস স্পেশাল: উড়ন্ত পতাকা, গর্বিত লাল সূর্য ও ঐতিহাসিক টাইমলাইন",
    bgStart: "#021f14",
    bgEnd: "#063b26",
    surface: "rgba(4, 43, 28, 0.86)",
    surfaceBorder: "rgba(239, 68, 68, 0.5)",
    primary: "#ef4444",
    secondary: "#10b981",
    textPrimary: "#ffffff",
    textMuted: "#a7f3d0",
    gridColor: "rgba(16, 185, 129, 0.07)",
    previewTitle: "বিজয়ের ৫৫ বছর",
    previewSubtitle: "১৬ ডিসেম্বর ১৯৭১ • লাল-সবুজ থিম",
    previewPill: "বিজয় স্পেশাল",
    visualStyle: "victory-bd",
  },
  {
    id: "warm-paper",
    name: "ওয়ার্ম পেপার",
    englishName: "Warm Paper",
    description: "ক্রিম কাগজের উষ্ণ রঙ, গল্প বলার স্টাইল, হাতে আঁকা আইকন আর ধীরে সরে যাওয়া ফ্রেম",
    bgStart: "#f5efe6",
    bgEnd: "#e8dcc8",
    surface: "rgba(255, 252, 245, 0.94)",
    surfaceBorder: "rgba(120, 88, 52, 0.22)",
    primary: "#c2410c",
    secondary: "#15803d",
    textPrimary: "#1c1917",
    textMuted: "#57534e",
    gridColor: "rgba(120, 88, 52, 0.06)",
    isLight: true,
    previewTitle: "রোজ ১% ভালো হও",
    previewSubtitle: "ছোট্ট একটা টিপস • স্টোরিটেলিং",
    previewPill: "পেপার লুক",
    visualStyle: "warm-paper",
  },
  {
    id: "classic-motion",
    name: "ক্লাসিক মোশন",
    englishName: "Classic Motion",
    description: "গাঢ় ঝলমলে নীল গ্র্যাডিয়েন্ট, পুরো স্ক্রিন জুড়ে বড় আইকন ও স্পষ্ট কাইনেটিক টাইটেল",
    bgStart: "#0b2569",
    bgEnd: "#1d4ed8",
    surface: "rgba(15, 36, 98, 0.78)",
    surfaceBorder: "rgba(147, 197, 253, 0.42)",
    primary: "#38bdf8",
    secondary: "#fde047",
    textPrimary: "#ffffff",
    textMuted: "#bfdbfe",
    gridColor: "rgba(147, 197, 253, 0.08)",
    previewStat: "৬",
    previewTitle: "টা অভ্যাস যা ঘুম ভালো করে",
    previewSubtitle: "ভাইরাল লিস্ট ও টিপস স্টাইল",
    previewPill: "ক্লাসিক ব্লু",
    visualStyle: "classic-motion",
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
  "9:16": { width: 720, height: 1280, label: "Reels, Shorts (৯:১৬)" },
  "16:9": { width: 1280, height: 720, label: "YouTube (১৬:৯)" },
  "1:1": { width: 1080, height: 1080, label: "ফেসবুক ফিড (১:১)" },
};

export const SAMPLE_SCRIPTS = {
  bn: `মাত্র ১ মিনিটে বানান প্রফেশনাল মোশন গ্রাফিক্স ভিডিও!
আগে একটি এক্সপ্লেইনার ভিডিও বানাতে ঘণ্টার পর ঘণ্টা এডিটিং করতে হতো।
এখন শুধু আপনার স্ক্রিপ্ট আর ভয়েস দিন — AI নিজেই বানাবে সব অ্যানিমেটেড সিন।
৯৫% সময় বাঁচবে, কোনো ওয়াটারমার্ক নেই, আর সরাসরি ব্রাউজার থেকেই HD ভিডিও ডাউনলোড!
কী কী থাকছে? ৮টি প্রিমিয়াম ভিজ্যুয়াল স্টাইল, ১০টি অ্যানিমেশন টেমপ্লেট, এবং লাইভ টাইমলাইন সিঙ্ক।
আজই ট্রাই করুন Chef Mizan Video Studio — আর কন্টেন্ট বানান ১০ গুণ দ্রুত!`,
  en: `Turn Any Script Into Studio-Grade Motion Graphics in Seconds!
Traditional video editing takes 5+ hours of keyframing and expensive software.
With Chef Mizan Video Studio, just paste your script and upload or record your voiceover.
Choose from 8 visual styles and 10 animated SaaS templates: Stat Counters, Bar Charts, and Kinetic Text.
Sync every scene on the live timeline and export HD video directly from your browser — 100% Free!
Start creating high-retention YouTube Shorts and explainers today at chefmizan.cyou!`,
};

export const DEFAULT_INITIAL_SCENES: StudioScene[] = [
  {
    id: "scene-init-1",
    template: "hero-title",
    duration: 4.5,
    badge: "CHEF MIZAN STUDIO • 100% FREE",
    headline: "স্ক্রিপ্ট দাও। অ্যানিমেটেড ভিডিও নাও।",
    subtitle: "শুধু লেখা আর ভয়েস দিন — ব্রাউজারেই তৈরি হবে প্রফেশনাল মোশন গ্রাফিক্স!",
  },
  {
    id: "scene-init-2",
    template: "stat-counter",
    duration: 4.0,
    badge: "SPEED BOOST",
    headline: "কন্টেন্ট তৈরি হবে ১০ গুণ দ্রুত",
    statValue: "95%",
    statLabel: "সময় সাশ্রয় • কোনো এডিটিং অভিজ্ঞতা ছাড়াই",
  },
  {
    id: "scene-init-3",
    template: "feature-cards",
    duration: 5.0,
    badge: "PREMIUM TEMPLATES",
    headline: "এক স্টুডিওতেই সব প্রফেশনাল ফিচার",
    items: [
      "৮টি প্রিমিয়াম ভিজ্যুয়াল স্টাইল ও ১০টি সিন লেআউট",
      "Cloudflare ফ্রি AI সিন জেনারেটর",
      "সরাসরি ব্রাউজার থেকে ফ্রি HD ডাউনলোড",
    ],
  },
  {
    id: "scene-init-4",
    template: "cta-outro",
    duration: 4.0,
    badge: "START FREE TODAY",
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
  totalAudioDuration?: number,
  pace: AnimationPace = "standard"
): StudioScene[] {
  const rawLines = script
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const chunks: string[] = [];
  for (const line of rawLines) {
    if (line.length > 130) {
      const sentences = line.split(/(?<=[.!?।])\s+/).filter(Boolean);
      chunks.push(...sentences);
    } else {
      chunks.push(line);
    }
  }

  if (chunks.length === 0) return DEFAULT_INITIAL_SCENES;

  const middleTemplates: SceneTemplateType[] =
    pace === "caption-focus"
      ? ["kinetic-text", "quote-spotlight", "kinetic-text", "stat-counter"]
      : pace === "energetic"
        ? [
            "kinetic-text",
            "stat-counter",
            "feature-cards",
            "bar-chart",
            "comparison",
            "checklist",
            "timeline-steps",
          ]
        : [
            "kinetic-text",
            "stat-counter",
            "feature-cards",
            "comparison",
            "bar-chart",
            "checklist",
            "timeline-steps",
            "quote-spotlight",
          ];

  const paceMultiplier = pace === "energetic" ? 0.85 : pace === "caption-focus" ? 1.05 : 1.0;

  const scenes: StudioScene[] = chunks.map((text, idx) => {
    const id = `scene-${Date.now()}-${idx}`;
    const isFirst = idx === 0;
    const isLast = idx === chunks.length - 1 && chunks.length > 1;

    // Detect English or Bengali digits for stat-counter
    const numMatch = text.match(/([\d০-৯]+(?:\.[\d০-৯]+)?\s*(?:%|x|X|K|M|B|\+|গুণ|লাখ|কোটি|মিনিট|বছর)?)/);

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

    const baseDuration = Math.max(
      2.6,
      Math.min(7.5, Math.round((text.split(/\s+/).length / 2.6 + 1.8) * paceMultiplier * 10) / 10)
    );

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
        leftTitle: "আগে (Traditional)",
        rightTitle: "এখন (AI Studio)",
        items: [subtitle || "ঘণ্টার পর ঘণ্টা ম্যানুয়াল এডিটিং", "১ ক্লিকেই প্রফেশনাল মোশন গ্রাফিক্স"],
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

  if (totalAudioDuration && totalAudioDuration > 2) {
    const currentTotal = scenes.reduce((acc, s) => acc + s.duration, 0);
    if (currentTotal > 0) {
      const ratio = totalAudioDuration / currentTotal;
      return scenes.map((s) => ({
        ...s,
        duration: Math.max(1.4, Math.round(s.duration * ratio * 10) / 10),
      }));
    }
  }

  return scenes;
}
