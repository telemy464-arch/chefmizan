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
  | "cta-outro"
  // 19 User-Requested Motion Effects & Pro Templates
  | "orbit-effect"
  | "chat-takeover"
  | "frame-escape"
  | "snap-zoom"
  | "checklist-pop"
  | "headline-stack"
  | "zoom-portal"
  | "growth-curve"
  | "studio-reveal"
  | "b-roll-overlay"
  | "paper-cutout"
  | "dolly-zoom"
  | "magazine-cover"
  | "liquid-glass"
  | "zoom-through-cut"
  | "green-screen"
  | "frame-break"
  | "digital-zoom"
  | "phone-mockup";

export type TextEffectType =
  | "none"
  | "quick-text-branding"
  | "bouncing-title-block"
  | "cinematic-text-lines"
  | "fast-bounce-stomp"
  | "word-by-word-pop"
  | "glitch-typewriter";

export type AspectRatio = "16:9" | "9:16" | "1:1";

export type AnimationPace = "standard" | "energetic" | "caption-focus";

export type VisualCharacterType =
  | "none"
  | "bot"
  | "creator"
  | "rocket"
  | "brain"
  | "trophy"
  | "custom";

export type CharacterMood =
  | "explaining"
  | "excited"
  | "curious"
  | "warning"
  | "celebrating";

export interface StudioScene {
  id: string;
  template: SceneTemplateType;
  textEffect?: TextEffectType;
  altTemplate?: SceneTemplateType;
  codexId?: string;
  emoji?: string;
  character?: VisualCharacterType;
  characterMood?: CharacterMood;
  duration: number; // seconds
  badge?: string;
  headline: string;
  subtitle?: string;
  statValue?: string;
  statLabel?: string;
  items?: string[];
  leftTitle?: string;
  rightTitle?: string;
  tableRows?: { label: string; colA: string; colB: string }[];
  chartData?: { label: string; value: number }[];
  ctaText?: string;
  imageUrl?: string;
  showMainAnimation?: boolean;
  spokenWords?: { index: number; start: number; end: number; word: string }[];
}

export const EMOJI_PRESETS: string[] = [
  "🚀", "🔥", "💡", "🤖", "🎬", "💰", "📈", "⚡",
  "🧠", "📱", "🎯", "👑", "✨", "🎙️", "💻", "🎉",
];

export const VISUAL_CHARACTERS: {
  id: VisualCharacterType;
  label: string;
  icon: string;
}[] = [
  { id: "creator", label: "Creator Host", icon: "🧑‍💻" },
  { id: "bot", label: "AI Robot", icon: "🤖" },
  { id: "custom", label: "Custom Photo", icon: "🖼️" },
  { id: "rocket", label: "Rocket Boost", icon: "🚀" },
  { id: "brain", label: "Brain Spark", icon: "🧠" },
  { id: "trophy", label: "Winner Trophy", icon: "🏆" },
  { id: "none", label: "শুধু ইমোজি", icon: "✨" },
];

export function stripEmotionTags(text: string): string {
  return text.replace(/\[[^\]]+\]/g, "").replace(/\s+/g, " ").trim();
}

export function inferVisualsFromText(
  text: string,
  idx: number
): { emoji: string; character: VisualCharacterType } {
  const lower = text.toLowerCase();
  if (/claude|chatgpt|gemini|ai|bot|code|python|remotion|system|skill/.test(lower)) {
    return { emoji: "🤖", character: "bot" };
  }
  if (/video|film|voice|mic|caption|subtitle|after effects|animation|edit|ভিডিও|ভয়েস|অ্যানিমেশন/.test(lower)) {
    return { emoji: "🎬", character: "creator" };
  }
  if (/speed|fast|growth|boost|shortcut|rocket|launch|দ্রুত|১০ গুণ|৯৫%/.test(lower)) {
    return { emoji: "🚀", character: "rocket" };
  }
  if (/idea|think|learn|consistency|style|guide|ভাবতে|কৌশল|টিপস/.test(lower)) {
    return { emoji: "💡", character: "brain" };
  }
  if (/dm|win|best|pro|free|money|টাকা|ফ্রি|কিন|অর্ডার|ফলো/.test(lower)) {
    return { emoji: "🎉", character: "trophy" };
  }
  const fallbackChars: VisualCharacterType[] = ["creator", "bot", "rocket", "brain", "trophy"];
  const fallbackEmojis = ["✨", "🔥", "⚡", "🎯", "👑"];
  return {
    emoji: fallbackEmojis[idx % fallbackEmojis.length],
    character: fallbackChars[idx % fallbackChars.length],
  };
}

export interface TextEffectMeta {
  id: TextEffectType;
  name: string;
  bnLabel: string;
  desc: string;
  isPro?: boolean;
}

export const TEXT_EFFECT_CATALOG: TextEffectMeta[] = [
  {
    id: "none",
    name: "Default Clean",
    bnLabel: "সাধারণ ক্লিন",
    desc: "স্ট্যান্ডার্ড স্মুথ ফেড-ইন টেক্সট",
    isPro: false,
  },
  {
    id: "quick-text-branding",
    name: "Quick Text Branding",
    bnLabel: "কুইক টেক্সট ব্র্যান্ডিং",
    desc: "স্লিক কালার বার সুইপ ও ব্র্যান্ড রিভিল",
    isPro: false,
  },
  {
    id: "bouncing-title-block",
    name: "Bouncing Title Block",
    bnLabel: "বাউন্সিং টাইটেল ব্লক",
    desc: "ইলাস্টিক স্প্রিং বাউন্স সহ হাইলাইট ব্লক",
    isPro: false,
  },
  {
    id: "word-by-word-pop",
    name: "Word-by-Word Pop",
    bnLabel: "ওয়ার্ড-বাই-ওয়ার্ড পপ",
    desc: "প্রতিটি শব্দ আলাদা করে পপ ও হাইলাইট",
    isPro: false,
  },
  {
    id: "cinematic-text-lines",
    name: "Cinematic Text Lines",
    bnLabel: "সিনেমাটিক টেক্সট লাইন",
    desc: "উপরে-নিচে এক্সপ্যান্ডিং সিনেমাটিক লাইন রিভিল",
    isPro: true,
  },
  {
    id: "fast-bounce-stomp",
    name: "Fast Bounce Stomp",
    bnLabel: "ফাস্ট বাউন্স স্টম্প",
    desc: "পাঞ্চি স্টম্প স্কেল বাউন্স এনার্জি ইফেক্ট",
    isPro: true,
  },
  {
    id: "glitch-typewriter",
    name: "Glitch Typewriter",
    bnLabel: "গ্লিচ টাইপরাইটার",
    desc: "প্রোগ্রেসিভ টাইপ ও কাইনেটিক গ্লিচ ফ্ল্যাশ",
    isPro: true,
  },
];

export interface StudioTheme {
  id: string;
  name: string;
  englishName: string;
  description: string;
  isPro?: boolean;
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
    isPro: true,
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
    previewPill: "PRO সিনেমাটিক",
    visualStyle: "cinematic-3d",
  },
  {
    id: "clean-explainer",
    name: "ক্লিন এক্সপ্লেইনার",
    englishName: "Clean Explainer",
    description: "সাদা পেজ, উপরে হেডিং, মাঝে স্মার্ট কার্ড/মডেল উঠবে, নিচে স্পষ্ট বাংলা সাবটাইটেল",
    isPro: false,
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
    previewPill: "ফ্রি হোয়াইট",
    visualStyle: "clean-explainer",
  },
  {
    id: "pro-emerald",
    name: "শেফ মিজান প্রো",
    englishName: "Chef Mizan Pro",
    description: "আমাদের নিজস্ব প্রিমিয়াম লুক: রাতের সবুজে লাইম-ইয়েলো আলো, গ্লাস কার্ড ও স্মার্ট মোশন",
    isPro: true,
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
    previewPill: "PRO সিগনেচার",
    visualStyle: "pro-emerald",
  },
  {
    id: "tech-launch",
    name: "টেক লঞ্চ",
    englishName: "Tech Launch",
    description: "টুল আর প্রোডাক্ট লঞ্চের লুক: প্রতিটি সিনে নতুন রঙ, জ্বলজ্বলে সার্চ বার ও স্মার্ট কার্ড",
    isPro: true,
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
    previewPill: "PRO টেক",
    visualStyle: "tech-launch",
  },
  {
    id: "victory-bd",
    name: "বিজয় দিবস",
    englishName: "Victory BD",
    description: "লাল-সবুজের বিজয় দিবস স্পেশাল: উড়ন্ত পতাকা, গর্বিত লাল সূর্য ও ঐতিহাসিক টাইমলাইন",
    isPro: true,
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
    previewPill: "PRO স্পেশাল",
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
  category: "Pro Effects" | "Camera & Zoom" | "Editorial & UI" | "Core SaaS";
  shortDesc: string;
  isPro?: boolean;
}

export const TEMPLATE_CATALOG: TemplateMeta[] = [
  // === 19 USER-REQUESTED PRO EFFECTS & TEMPLATES (2 Free Starters + 17 PRO) ===
  { id: "checklist-pop", label: "Checklist Pop", category: "Pro Effects", shortDesc: "Bouncy sequential pop-in checklist cards", isPro: false },
  { id: "headline-stack", label: "Headline Stack", category: "Editorial & UI", shortDesc: "Bold 3-tier slamming kinetic headline bars", isPro: false },
  { id: "orbit-effect", label: "Orbit Effect", category: "Pro Effects", shortDesc: "Glowing revolving orbit nodes around center", isPro: true },
  { id: "chat-takeover", label: "Chat Takeover", category: "Editorial & UI", shortDesc: "Full-screen popping AI / WhatsApp chat bubbles", isPro: true },
  { id: "frame-escape", label: "Frame Escape", category: "Pro Effects", shortDesc: "Subject card breaking out of a glowing frame", isPro: true },
  { id: "snap-zoom", label: "Snap Zoom", category: "Camera & Zoom", shortDesc: "Punchy fast ease-out snap zoom impact", isPro: true },
  { id: "zoom-portal", label: "Zoom Portal", category: "Camera & Zoom", shortDesc: "Expanding glowing portal tunnel rings", isPro: true },
  { id: "growth-curve", label: "Growth Curve", category: "Pro Effects", shortDesc: "Animated exponential Bezier growth curve", isPro: true },
  { id: "studio-reveal", label: "Studio Reveal", category: "Pro Effects", shortDesc: "Dual cinematic shutter sweep with light flare", isPro: true },
  { id: "b-roll-overlay", label: "B-roll Overlay", category: "Editorial & UI", shortDesc: "Framed B-roll image overlay + lower third", isPro: true },
  { id: "paper-cutout", label: "Paper Cutout", category: "Editorial & UI", shortDesc: "Layered tactile paper cutout card with tilt", isPro: true },
  { id: "dolly-zoom", label: "Dolly Zoom", category: "Camera & Zoom", shortDesc: "Vertigo opposing bg/foreground depth zoom", isPro: true },
  { id: "magazine-cover", label: "Magazine Cover", category: "Editorial & UI", shortDesc: "Bold editorial magazine cover masthead layout", isPro: true },
  { id: "liquid-glass", label: "Liquid Glass", category: "Pro Effects", shortDesc: "Frosted glassmorphism card with liquid sheen", isPro: true },
  { id: "zoom-through-cut", label: "Zoom Through Cut", category: "Camera & Zoom", shortDesc: "Hyper-zoom punch-through cut transition", isPro: true },
  { id: "green-screen", label: "Green Screen", category: "Pro Effects", shortDesc: "Chroma-key #00b140 background for editing", isPro: true },
  { id: "frame-break", label: "Frame Break", category: "Pro Effects", shortDesc: "Splitting frame brackets bursting outward", isPro: true },
  { id: "digital-zoom", label: "Digital Zoom", category: "Camera & Zoom", shortDesc: "Camera HUD viewfinder + digital step zoom", isPro: true },
  { id: "phone-mockup", label: "Phone Mockup", category: "Editorial & UI", shortDesc: "Floating smartphone bezel with live UI card", isPro: true },

  // === CORE 10 FREE SAAS TEMPLATES ===
  { id: "hero-title", label: "Hero Title Reveal", category: "Core SaaS", shortDesc: "Cinematic SaaS opener with badge & kinetic headline", isPro: false },
  { id: "kinetic-text", label: "Kinetic Typography", category: "Core SaaS", shortDesc: "Word-by-word punchy animated text highlight", isPro: false },
  { id: "stat-counter", label: "Animated Stat Counter", category: "Core SaaS", shortDesc: "Big live-counting metric with growth pill", isPro: false },
  { id: "feature-cards", label: "3-Card Feature Bento", category: "Core SaaS", shortDesc: "Staggered glass cards for key highlights", isPro: false },
  { id: "bar-chart", label: "Data Bar Chart", category: "Core SaaS", shortDesc: "Smoothly growing analytics comparison bars", isPro: false },
  { id: "comparison", label: "Before vs After Split", category: "Core SaaS", shortDesc: "Two-column contrast panel for problem/solution", isPro: false },
  { id: "checklist", label: "Animated Checklist", category: "Core SaaS", shortDesc: "Sequential check-off list for steps or benefits", isPro: false },
  { id: "quote-spotlight", label: "Quote Spotlight", category: "Core SaaS", shortDesc: "Editorial callout card with glowing accent rail", isPro: false },
  { id: "timeline-steps", label: "3-Step Process Flow", category: "Core SaaS", shortDesc: "Connected numbered milestone timeline", isPro: false },
  { id: "cta-outro", label: "Viral CTA Outro", category: "Core SaaS", shortDesc: "Pulsing subscribe/visit call-to-action closing", isPro: false },
];

export function isTemplatePro(id: SceneTemplateType): boolean {
  return Boolean(TEMPLATE_CATALOG.find((t) => t.id === id)?.isPro);
}

export function isThemePro(id: string): boolean {
  return Boolean(STUDIO_THEMES.find((t) => t.id === id)?.isPro);
}

export function isTextEffectPro(id: TextEffectType): boolean {
  return Boolean(TEXT_EFFECT_CATALOG.find((e) => e.id === id)?.isPro);
}

export const ASPECT_DIMENSIONS: Record<AspectRatio, { width: number; height: number; label: string }> = {
  "9:16": { width: 720, height: 1280, label: "Reels, Shorts (৯:১৬)" },
  "16:9": { width: 1280, height: 720, label: "YouTube (১৬:৯)" },
  "1:1": { width: 1080, height: 1080, label: "ফেসবুক ফিড (১:১)" },
};

export const SAMPLE_SCRIPTS = {
  bn: `মাত্র ১ মিনিটে বানান প্রফেশনাল মোশন গ্রাফিক্স ভিডিও!
আগে একটি এক্সপ্লেইনার ভিডিও বানাতে ঘণ্টার পর ঘণ্টা এডিটিং করতে হতো।
এখন শুধু আপনার স্ক্রিপ্ট আর ভয়েস দিন — AI নিজেই বানাবে সব অ্যানিমেটেড সিন।
৯৫% সময় বাঁচবে, আর সরাসরি ব্রাউজার থেকেই HD ভিডিও ডাউনলোড!
কী কী থাকছে? ১৯টি প্রো মোশন ইফেক্ট, ৬টি টেক্সট অ্যানিমেশন, এবং ক্যাপকাট স্টাইল টাইমলাইন।
আজই ট্রাই করুন Chef Mizan Video Studio — আর কন্টেন্ট বানান ১০ গুণ দ্রুত!`,
  en: `Turn Any Script Into Studio-Grade Motion Graphics in Seconds!
Traditional video editing takes 5+ hours of keyframing and expensive software.
With Chef Mizan Video Studio, just paste your script and upload or record your voiceover.
Choose from 19 Pro Motion Effects, 6 Text Animations, and a CapCut-style multi-track timeline.
Sync every clip on the live timeline and export HD video directly from your browser!
Start creating high-retention YouTube Shorts and explainers today at chefmizan.cyou!`,
};

export const DEFAULT_INITIAL_SCENES: StudioScene[] = [
  {
    id: "scene-init-1",
    template: "hero-title",
    textEffect: "quick-text-branding",
    emoji: "🎬",
    character: "creator",
    duration: 4.5,
    badge: "CHEF MIZAN PRO STUDIO",
    headline: "স্ক্রিপ্ট দাও। অ্যানিমেটেড ভিডিও নাও।",
    subtitle: "শুধু লেখা আর ভয়েস দিন — ব্রাউজারেই তৈরি হবে প্রফেশনাল মোশন গ্রাফিক্স!",
    showMainAnimation: true,
  },
  {
    id: "scene-init-2",
    template: "stat-counter",
    textEffect: "bouncing-title-block",
    emoji: "🚀",
    character: "rocket",
    duration: 4.0,
    badge: "SPEED BOOST",
    headline: "কন্টেন্ট তৈরি হবে ১০ গুণ দ্রুত",
    statValue: "95%",
    statLabel: "সময় সাশ্রয় • কোনো এডিটিং অভিজ্ঞতা ছাড়াই",
    showMainAnimation: true,
  },
  {
    id: "scene-init-3",
    template: "checklist-pop",
    textEffect: "word-by-word-pop",
    emoji: "🤖",
    character: "bot",
    duration: 5.0,
    badge: "SMART TIMELINE",
    headline: "এক স্টুডিওতেই সব প্রফেশনাল ইফেক্ট",
    items: [
      "প্রতিদিন ২টি ফ্রি HD ভিডিও এক্সপোর্ট",
      "১৯টি মোশন ইফেক্ট ও ৬টি টেক্সট অ্যানিমেশন",
      "ক্যাপকাট-স্টাইল লাইভ টাইমলাইন এডিটর",
    ],
    showMainAnimation: true,
  },
  {
    id: "scene-init-4",
    template: "cta-outro",
    textEffect: "none",
    emoji: "🎉",
    character: "trophy",
    duration: 4.0,
    badge: "START TODAY",
    headline: "আজই আপনার প্রথম ভিডিও বানান!",
    subtitle: "Chef Mizan • AI Video SaaS Studio",
    ctaText: "chefmizan.cyou",
    showMainAnimation: true,
  },
];

export function detectMoodFromText(text: string): CharacterMood {
  const lower = text.toLowerCase();
  if (/\?|কেন|কিভাবে|কীভাবে|জানেন|পারছো না|চাও/.test(lower)) return "curious";
  if (/কঠিন|সমস্যা|খরচ|ঝামেলা|ভুল|সাবধান|লস|হাজার হাজার|লাগবে না|না পারলে/.test(lower)) {
    return "warning";
  }
  if (/ফ্রি|গিভঅ্যাওয়ে|অফার|ফলো|কমেন্ট|শেয়ার|জেতো|সাকসেস|রেডি|বাম্পার|প্রো|free|win|giveaway/.test(lower)) {
    return "celebrating";
  }
  if (/দ্রুত|১ মিনিট|৯৫%|১০ গুণ|ai|স্মার্ট|অ্যানিমেশন|ম্যাজিক|বুম|fast|pro|instant/.test(lower)) {
    return "excited";
  }
  return "explaining";
}

export function autoGenerateScenesFromScript(
  script: string,
  totalAudioDuration?: number,
  pace: AnimationPace = "standard",
  lockedCharacter: VisualCharacterType = "creator",
  timedWords?: { index: number; start: number; end: number; word: string }[]
): StudioScene[] {
  const cleaned = stripEmotionTags(script);

  interface BeatSlice {
    text: string;
    words?: { index: number; start: number; end: number; word: string }[];
    exactDuration?: number;
  }

  const beats: BeatSlice[] = [];

  // 1. If we have exact timed words from Whisper or Web Audio alignment, partition directly along
  // sentence punctuation or natural acoustic pauses (>0.32s gap) for 100% voice-to-scene sync!
  if (timedWords && timedWords.length > 0) {
    let chunkStart = 0;
    const minWords = pace === "energetic" ? 5 : 6;
    const maxWords = pace === "energetic" ? 10 : pace === "caption-focus" ? 15 : 12;

    for (let i = 0; i < timedWords.length; i++) {
      const w = timedWords[i];
      const next = timedWords[i + 1];
      const count = i - chunkStart + 1;
      const endsSentence = /[.!?।]$/.test(w.word);
      const bigPause = next ? next.start - w.end >= 0.34 : false;
      const isLastWord = i === timedWords.length - 1;

      if (
        isLastWord ||
        (endsSentence && count >= minWords) ||
        (bigPause && count >= minWords) ||
        count >= maxWords
      ) {
        const slice = timedWords.slice(chunkStart, i + 1);
        const startT = chunkStart === 0 ? 0 : timedWords[chunkStart].start;
        const endT = isLastWord
          ? Math.max(w.end, totalAudioDuration || w.end)
          : next
            ? next.start
            : w.end;
        beats.push({
          text: slice.map((x) => x.word).join(" "),
          words: slice,
          exactDuration: Math.max(1.2, Math.round((endT - startT) * 100) / 100),
        });
        chunkStart = i + 1;
      }
    }
  } else {
    const rawLines = cleaned
      .split(/\n+/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    for (const line of rawLines) {
      const sentences = line
        .split(/(?<=[.!?।])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const s of sentences) {
        const words = s.split(/\s+/).filter(Boolean);
        if (words.length > 13) {
          const mid = Math.ceil(words.length / 2);
          beats.push({ text: words.slice(0, mid).join(" ") });
          beats.push({ text: words.slice(mid).join(" ") });
        } else if (words.length > 0) {
          beats.push({ text: s });
        }
      }
    }
  }

  if (beats.length === 0) return DEFAULT_INITIAL_SCENES;

  const fallbackPool: SceneTemplateType[] = [
    "quote-spotlight",
    "checklist-pop",
    "stat-counter",
    "headline-stack",
    "kinetic-text",
    "feature-cards",
    "timeline-steps",
    "comparison",
    "bar-chart",
  ];

  const paceMultiplier = pace === "energetic" ? 0.85 : pace === "caption-focus" ? 1.05 : 1.0;
  let prevTemplate: SceneTemplateType | null = null;

  const scenes: StudioScene[] = beats.map((beat, idx) => {
    const text = beat.text;
    const id = `scene-${Date.now()}-${idx}`;
    const isFirst = idx === 0;
    const isLast = idx === beats.length - 1 && beats.length > 1;
    const lower = text.toLowerCase();
    const numMatch = text.match(/([\d০-৯]+(?:\.[\d০-৯]+)?\s*(?:%|x|X|K|M|B|\+|টাকা|৳|গুণ|লাখ|কোটি|মিনিট|বছর|মাস|টি)?)/);
    const visuals = inferVisualsFromText(text, idx);
    const mood = detectMoodFromText(text);

    // Pick topic-matched template strictly matching what is spoken in THIS exact beat
    let template: SceneTemplateType = "kinetic-text";
    if (isFirst) {
      template = "hero-title";
    } else if (isLast && /dm|ডিএম|ফলো|follow|subscribe|ক্লিক|যোগাযোগ|কমেন্ট|শেয়ার/.test(lower)) {
      template = "phone-mockup";
    } else if (isLast) {
      template = "cta-outro";
    } else if (/বনাম|vs|তুলনা|আগে|পরে|কিন্তু|হাজার হাজার টাকা|ফ্রি.*pro|pro.*ফ্রি|৯৯ টাকা/.test(lower)) {
      template = "comparison";
    } else if (/\?|কেন|কিভাবে|কীভাবে|পারছো না|চাও|জানেন/.test(lower)) {
      template = "quote-spotlight";
    } else if (/claude|chatgpt|gemini|ai-কে|ai নিজেই|স্মার্ট ai|প্রম্পট|বুঝে যাবে/.test(lower)) {
      template = "chat-takeover";
    } else if (/voice|audio|ভয়েস|মাইক|সাউন্ড|podcast|রেকর্ড/.test(lower)) {
      template = "orbit-effect";
    } else if (/word-by-word|subtitle|caption|সাবটাইটেল|অ্যানিমেশন/.test(lower)) {
      template = "kinetic-text";
    } else if (/faceless|channel|page|creator|কাদের|তিনটি|৩টি|প্রথমত|দ্বিতীয়ত|তৃতীয়ত/.test(lower)) {
      template = "feature-cards";
    } else if (/style|consistent|একই|স্টাইল|system|3d|টেমপ্লেট/.test(lower)) {
      template = "liquid-glass";
    } else if (/skill|preset|built-in|workflow|pack|টাইমলাইন|ডাউনলোড|hd/.test(lower)) {
      template = "studio-reveal";
    } else if (/step|ধাপ|প্রথম|তারপর|থেকে|সাজানো|কাস্টমাইজ/.test(lower)) {
      template = "checklist-pop";
    } else if (numMatch) {
      template = "stat-counter";
    } else {
      template = fallbackPool[idx % fallbackPool.length];
    }

    if (template === prevTemplate) {
      template = fallbackPool[(idx + 2) % fallbackPool.length];
    }
    prevTemplate = template;

    const baseDuration =
      beat.exactDuration ??
      Math.max(
        2.2,
        Math.min(6.0, Math.round((text.split(/\s+/).length / 2.5 + 1.4) * paceMultiplier * 10) / 10)
      );

    // Extract a SHORT, punchy 2-4 word visual headline from the EXACT words spoken here
    const commaItems = text
      .split(/[,،•;|—–]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 1);

    const words = text.replace(/[.,!?।]/g, "").split(/\s+/).filter(Boolean);
    const shortHeadline =
      words.length <= 4 ? text.replace(/[।.]$/, "") : words.slice(0, 4).join(" ");
    const shortSubtitle =
      words.length > 4 ? words.slice(4, 8).join(" ") : undefined;

    const chatApp = /claude/i.test(text)
      ? "Claude"
      : /chatgpt/i.test(text)
        ? "ChatGPT"
        : /gemini/i.test(text)
          ? "Gemini"
          : "Chef Mizan AI";

    // Build structured table rows when template is comparison
    const tableRows =
      template === "comparison"
        ? [
            {
              label: "সময়",
              colA: "ঘণ্টার পর ঘণ্টা",
              colB: "মাত্র ১ মিনিট",
            },
            {
              label: "খরচ",
              colA: "হাজার হাজার টাকা",
              colB: "ফ্রি / ৳৯৯ মাসিক",
            },
            {
              label: "দক্ষতা",
              colA: "কঠিন এডিটিং",
              colB: "১-ক্লিক স্মার্ট AI",
            },
          ]
        : undefined;

    return {
      id,
      template,
      textEffect: "none",
      emoji: visuals.emoji,
      character: lockedCharacter,
      characterMood: mood,
      duration: baseDuration,
      badge: template === "chat-takeover" ? chatApp : isFirst ? "HOOK" : `SCENE 0${idx + 1}`,
      headline: shortHeadline,
      subtitle: shortSubtitle,
      statValue: numMatch ? numMatch[1].trim() : String(idx + 1),
      statLabel: shortHeadline,
      leftTitle: template === "comparison" ? "আগের পদ্ধতি" : words[0] || shortHeadline,
      rightTitle: template === "comparison" ? "Chef Mizan AI" : words[1] || shortSubtitle || "স্মার্ট",
      tableRows,
      items:
        template === "chat-takeover"
          ? [words.slice(0, 5).join(" "), "বুঝেছি! সিন রেডি ✨"]
          : commaItems.length >= 2
            ? commaItems.slice(0, 4).map((x) => x.split(/\s+/).slice(0, 3).join(" "))
            : [shortHeadline, shortSubtitle || "স্মার্ট ওয়ার্কফ্লো", "প্রো কোয়ালিটি"],
      ctaText: isLast ? (/কমেন্ট|comment/i.test(lower) ? 'কমেন্টে লিখুন "PRO"' : "এখনই শুরু করুন") : undefined,
      spokenWords: beat.words,
      showMainAnimation: true,
    };
  });

  // Only scale if we didn't have exact timedWords
  if (!timedWords?.length && totalAudioDuration && totalAudioDuration > 2) {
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
