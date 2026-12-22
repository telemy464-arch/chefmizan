import type {
  StudioScene,
  SceneTemplateType,
  StudioTheme,
  AnimationPace,
} from "@/data/studioTemplates";

export interface TimedWord {
  index: number; // 1-based word number (w1, w2...)
  start: number; // seconds
  end: number; // seconds
  word: string;
}

export type ChatAIProvider = "claude" | "aistudio" | "gemini" | "chatgpt";

export const CHAT_AI_PROVIDERS: {
  id: ChatAIProvider;
  name: string;
  tagline: string;
  url: string;
}[] = [
  {
    id: "claude",
    name: "Claude",
    tagline: "সবচেয়ে নির্ভুল",
    url: "https://claude.ai/new",
  },
  {
    id: "aistudio",
    name: "AI Studio",
    tagline: "নির্ভুল, লিমিট বেশি",
    url: "https://aistudio.google.com/prompts/new_chat",
  },
  {
    id: "gemini",
    name: "Gemini",
    tagline: "দ্রুত আর সহজ",
    url: "https://gemini.google.com/app",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    tagline: "স্ক্রিপ্ট থাকলে চলে",
    url: "https://chatgpt.com/",
  },
];

/**
 * Splits script into timed words distributed across audioDuration (or estimated reading duration).
 */
export function buildWordList(script: string, audioDuration?: number): TimedWord[] {
  const tokens = script
    .replace(/\r/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean);

  if (tokens.length === 0) return [];

  // Estimate duration (~2.3 words/sec for Bangla/English narration) if no audio uploaded
  const totalSec =
    audioDuration && audioDuration > 1
      ? audioDuration
      : Math.max(6, Math.round((tokens.length / 2.3) * 10) / 10);

  // Weight each word slightly by length + punctuation pause
  const weights = tokens.map((w) => {
    const base = Math.max(2, Math.min(14, w.replace(/[\[\]().,!?।]/g, "").length));
    const pauseBonus = /[.!?।]$/.test(w) ? 4.5 : /[,;:—–]$/.test(w) ? 2.2 : 0;
    return base + pauseBonus;
  });

  const weightSum = weights.reduce((a, b) => a + b, 0) || 1;
  let cursor = 0.04;
  const usable = Math.max(1, totalSec - 0.1);

  return tokens.map((word, idx) => {
    const dur = (weights[idx] / weightSum) * usable;
    const start = Math.round(cursor * 100) / 100;
    const end = Math.round((cursor + dur) * 100) / 100;
    cursor += dur;
    return {
      index: idx + 1,
      start,
      end,
      word,
    };
  });
}

/**
 * Generates the complete Chef Mizan Studio Director Prompt (compatible with Claude, Gemini, AI Studio, ChatGPT).
 */
export function buildDirectorPrompt(params: {
  script: string;
  words: TimedWord[];
  theme: StudioTheme;
  pace: AnimationPace;
  projectCode: string;
}): string {
  const { words, theme, pace, projectCode } = params;
  const totalSec = words.length > 0 ? words[words.length - 1].end : 30;
  const targetScenes = Math.max(4, Math.min(22, Math.round(totalSec / 4)));

  const paceInstruction =
    pace === "caption-focus"
      ? "CAPTION FOCUS: Big word-by-word subtitles are the star. Use calm scenes of 3-6s with clean visuals, icons, and 1-3 word titles."
      : pace === "energetic"
        ? "ENERGETIC MOTION: Fast-paced scene changes every 2-4s with bold counters, charts, cards, and kinetic hits."
        : "STANDARD EXPLAINER: Clean balanced scenes of 3-5s with clear visuals matching every idea.";

  const wordListText = words
    .map((w) => `${w.index} ${w.start.toFixed(2)}-${w.end.toFixed(2)} ${w.word}`)
    .join("\n");

  return `You are the DIRECTOR of a motion-graphics explainer video (${totalSec.toFixed(
    1
  )} seconds, Bangla & English) for Chef Mizan Video Studio.
The voice-over is ALREADY transcribed and timed: every spoken word with its exact time is in the WORD LIST at the end of this prompt. No audio is attached and none is needed.

Your reply will be pasted directly into Chef Mizan Video Studio, which parses it automatically and renders the animated video. So:
- Reply with ONE code block (\`\`\`text ... \`\`\`) so the user can copy it with one click. Nothing before or after it.
- Inside it: ONLY the scene plan in Studio Loom Code, exactly in the format below. No explanations, no comments, no markdown.

## WORD NUMBER TIMING RULES
- NEVER write timestamps on scene lines. Use WORD NUMBERS with "w" in front:
  S1 w1-w10 H01 title="অ্যানিমেটেড ভিডিও" kicker="Chef Mizan Studio"
  S2 w11-w20 T02 value=95 label="সময় সাশ্রয়"
- Every word from w1 to w${words.length} must belong to exactly one scene. No gaps, no overlaps.

## USER CHOICES
- Visual Style: ${theme.name} (${theme.englishName})
- ${paceInstruction}
- Write about ${targetScenes} scenes covering w1 to w${words.length}.
- On-screen text must be SHORT (1-5 words per parameter — keywords only, since word-by-word captions already appear at the bottom).
- Right after EVERY scene line, write ONE alternative line for the Randomize button:
  @ALT S<n> <TEMPLATE_ID> params...

## TEMPLATE CODEX (use ONLY these IDs)
- H01 | title, kicker, subtitle | Hero Title Reveal (Scene 1 Hook)
- H06 | icon, title, kicker | Icon Badge Intro Hook
- K01 | text, subtitle | Kinetic Word-by-Word Typography
- T01 | value, label, title | Animated Big Number / Stat Counter
- T02 | value, label | Percentage Progress Counter
- L05 | title, items=["a","b","c"] | 3-Card Feature Bento
- D01 | title, items=["Label:40","Label2:95"] | Animated Data Bar Chart
- C01 | title, left, right, items=["Before text","After text"] | Before vs After Split Comparison
- L02 | title, items=["Step 1","Step 2","Step 3"] | Animated Checklist
- Y01 | quote, author | Quote / Spotlight Callout Card
- L03 | title, items=["Step 1","Step 2","Step 3"] | 3-Step Process Timeline Flow
- E01 | heading, app, items=["me:প্রশ্ন","ai:উত্তর"] | Clean AI Chat / Explainer Card
- E03 | title, items=["পয়েন্ট ১","পয়েন্ট ২","পয়েন্ট ৩"] | Clean Options / Checklist Card
- O01 | title, subtitle, button | Viral Call-to-Action Outro (Last Scene)

## EXAMPLE REPLY FORMAT
@LOOM v1 #prj:${projectCode}
S1 w1-w10 H01 title="অ্যানিমেটেড ভিডিও" kicker="Chef Mizan Studio"
@ALT S1 K01 text="মাত্র ১ মিনিটে ভিডিও"
S2 w11-w22 T02 value=95 label="সময় বাঁচবে"
@ALT S2 L05 title="মূল সুবিধা" items=["দ্রুত","সহজ","ফ্রি"]
S3 w23-w32 O01 title="এখনই শুরু করো" button="chefmizan.cyou"
@ALT S3 K01 text="ফ্রি ট্রাই করো"
@END

## WORD LIST (number start-end word)
${wordListText}

## YOUR REPLY — one \`\`\`text code block starting with:
@LOOM v1 #prj:${projectCode}
covering w1 to w${words.length}, and ending with @END.`;
}

/**
 * Maps any MotionZ / Loom Codex template ID (H*, K*, T*, D*, L*, C*, E*, A*, I*, Y*, M*, N*, Q*, U*, V*, W*, X*, Z*, O*)
 * cleanly onto our 10 animated Canvas rendering templates.
 */
function mapCodexIdToTemplate(codexId: string): SceneTemplateType {
  const id = codexId.trim().toUpperCase();
  const family = id.charAt(0);

  if (id === "E03" || id === "L02" || id === "U04" || id === "X312") return "checklist";
  if (id === "E02" || id === "E11" || id === "E12" || id === "L03" || id === "L04" || id === "M06" || id === "X310" || id === "D170") {
    return "timeline-steps";
  }
  if (id === "E04" || family === "O" || id === "F09" || id === "A52" || id === "X306") {
    return "cta-outro";
  }
  if (family === "H" || id === "A40" || id === "X301") return "hero-title";
  if (family === "T" || family === "N" || family === "G" || id === "A05" || id === "M01" || id === "X302" || id === "X303") {
    return "stat-counter";
  }
  if (family === "D" || id === "X313") return "bar-chart";
  if (family === "C" || id === "E09" || id === "M02" || id === "M07" || id === "X311" || id === "X322") {
    return "comparison";
  }
  if (family === "L" || id === "E05" || id === "E06" || id === "I02" || id === "A06" || id === "X304") {
    return "feature-cards";
  }
  if (family === "Y" || id === "E08" || id === "E10" || id === "X308" || id === "X316") {
    return "quote-spotlight";
  }
  if (family === "K") return "kinetic-text";
  if (family === "E" || family === "A" || family === "Q" || family === "I" || family === "U") {
    return "feature-cards";
  }
  return "kinetic-text";
}

function parseKeyValueParams(raw: string): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  // Match key=["a","b"], key="value", or key=value
  const regex = /(\w+)=(?:\[([^\]]*)\]|"([^"]*)"|([^\s]+))/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(raw)) !== null) {
    const key = match[1];
    if (match[2] !== undefined) {
      const items = match[2]
        .split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, ""))
        .map((s) => s.replace(/@w?\d+(?:\.\d+)?$/i, "").trim()) // strip @w33 or @1.4 timing suffix
        .map((s) => {
          // strip prefix like "me:", "ai:", "chatgpt:", "*character:"
          const colonIdx = s.indexOf(":");
          if (colonIdx > 0 && colonIdx < 18 && !/^\d+$/.test(s.slice(colonIdx + 1).trim())) {
            return s.slice(colonIdx + 1).trim();
          }
          return s.replace(/^\*/, "");
        })
        .filter(Boolean);
      out[key] = items;
    } else if (match[3] !== undefined) {
      out[key] = match[3].replace(/[*_]/g, "").trim();
    } else if (match[4] !== undefined) {
      out[key] = match[4].trim();
    }
  }
  return out;
}

export interface ParseResult {
  scenes: StudioScene[];
  fixedCount: number;
  wordCountMatched: number;
  error?: string;
}

/**
 * Parses pasted @LOOM v1 / @MIZAN v1 code (or raw JSON scenes) into ready-to-render StudioScenes
 * with exact word-by-word captions mapped from the locked Word List.
 */
export function parseStudioSceneCode(rawInput: string, wordList: TimedWord[]): ParseResult {
  const cleaned = rawInput
    .trim()
    .replace(/^```[a-z]*\n?/i, "")
    .replace(/\n?```$/i, "")
    .trim();

  if (!cleaned) {
    return { scenes: [], fixedCount: 0, wordCountMatched: 0, error: "কোনো উত্তর পেস্ট করা হয়নি।" };
  }

  // Also accept raw JSON if user pasted JSON
  if (cleaned.startsWith("{") || cleaned.startsWith("[")) {
    try {
      const parsed = JSON.parse(cleaned);
      const arr = Array.isArray(parsed) ? parsed : parsed.scenes;
      if (Array.isArray(arr) && arr.length > 0) {
        const scenes: StudioScene[] = arr.map((s: Partial<StudioScene>, idx: number) => ({
          id: `json-scene-${Date.now()}-${idx}`,
          template: s.template || "kinetic-text",
          duration: typeof s.duration === "number" && s.duration >= 1 ? s.duration : 4.0,
          badge: s.badge || `SCENE 0${idx + 1}`,
          headline: s.headline || "Untitled Scene",
          subtitle: s.subtitle,
          statValue: s.statValue,
          statLabel: s.statLabel,
          items: s.items,
          ctaText: s.ctaText,
        }));
        return { scenes, fixedCount: 0, wordCountMatched: wordList.length };
      }
    } catch {
      // fall through to Loom Code parser
    }
  }

  const lines = cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const scenes: StudioScene[] = [];
  let fixedCount = 0;
  let matchedWords = 0;

  for (const line of lines) {
    if (line.startsWith("@ALT")) {
      // Attach alternative template to the previous scene for the Randomize button
      const altMatch = line.match(/^@ALT\s+S\d+\s+([A-Z]\d+)/i);
      if (altMatch && scenes.length > 0) {
        scenes[scenes.length - 1].altTemplate = mapCodexIdToTemplate(altMatch[1]);
      }
      continue;
    }

    if (line.startsWith("@") || line.startsWith("#")) continue;

    // Match: S1 w1-w10 H06 params...  OR  S1 00:00.0-00:06.4 E01 params...
    const sceneMatch = line.match(
      /^S(\d+)\s+(?:w(\d+)\s*-\s*w(\d+)|(\d{1,2}:\d{2}(?:\.\d+)?)\s*-\s*(\d{1,2}:\d{2}(?:\.\d+)?))\s+([A-Z]\d+)\s*(.*)$/i
    );

    if (!sceneMatch) {
      fixedCount++;
      continue;
    }

    const sceneNum = parseInt(sceneMatch[1], 10);
    const wStart = sceneMatch[2] ? parseInt(sceneMatch[2], 10) : null;
    const wEnd = sceneMatch[3] ? parseInt(sceneMatch[3], 10) : null;
    const tStartStr = sceneMatch[4];
    const tEndStr = sceneMatch[5];
    const codexId = sceneMatch[6].toUpperCase();
    const paramsStr = sceneMatch[7] || "";

    const params = parseKeyValueParams(paramsStr);
    const template = mapCodexIdToTemplate(codexId);

    // Compute exact duration & spoken words for this scene
    let duration = 4.0;
    let spokenWords: TimedWord[] = [];

    if (wStart !== null && wEnd !== null && wordList.length > 0) {
      const slice = wordList.filter((w) => w.index >= wStart && w.index <= wEnd);
      if (slice.length > 0) {
        spokenWords = slice;
        matchedWords += slice.length;
        const startSec = slice[0].start;
        const endSec = slice[slice.length - 1].end;
        duration = Math.max(1.5, Math.round((endSec - startSec) * 10) / 10);
      } else {
        fixedCount++;
      }
    } else if (tStartStr && tEndStr) {
      const toSec = (ts: string) => {
        const [m, s] = ts.split(":").map(Number);
        return (m || 0) * 60 + (s || 0);
      };
      const startSec = toSec(tStartStr);
      const endSec = toSec(tEndStr);
      duration = Math.max(1.5, Math.round((endSec - startSec) * 10) / 10);
      spokenWords = wordList.filter((w) => w.start >= startSec && w.start < endSec);
      matchedWords += spokenWords.length;
    }

    const str = (k: string) => (typeof params[k] === "string" ? (params[k] as string) : undefined);
    const arr = (k: string) => (Array.isArray(params[k]) ? (params[k] as string[]) : undefined);

    const headline =
      str("title") ||
      str("heading") ||
      str("text") ||
      str("question") ||
      str("quote") ||
      str("word") ||
      str("name") ||
      str("label") ||
      (spokenWords.length > 0
        ? spokenWords
            .slice(0, 5)
            .map((w) => w.word)
            .join(" ")
        : `Scene ${sceneNum}`);

    const subtitle =
      str("sub") ||
      str("subtitle") ||
      str("meaning") ||
      str("caption") ||
      str("reply") ||
      str("author") ||
      str("note");

    const badge = str("kicker") || str("tag") || str("badge") || str("app") || codexId;

    const rawItems = arr("items") || arr("points") || arr("lines") || arr("dos") || arr("pros");

    let chartData: { label: string; value: number }[] | undefined;
    if (template === "bar-chart" && rawItems) {
      chartData = rawItems.slice(0, 4).map((it, i) => {
        const parts = it.split(":");
        const val = parseFloat(parts[1] || "");
        return {
          label: parts[0] || `Item ${i + 1}`,
          value: Number.isFinite(val) ? Math.max(10, Math.min(100, val)) : 40 + i * 25,
        };
      });
    }

    const statVal =
      str("value") || str("to") || str("number") || str("newPrice") || str("amount");

    scenes.push({
      id: `loom-scene-${Date.now()}-${sceneNum}`,
      template,
      duration,
      badge,
      headline,
      subtitle,
      statValue: template === "stat-counter" ? `${str("prefix") || ""}${statVal || "100%"}${str("suffix") || ""}` : undefined,
      statLabel: template === "stat-counter" ? str("label") || subtitle : undefined,
      items:
        template === "comparison"
          ? [str("left") || str("before") || str("myth") || str("wrong") || "আগে", str("right") || str("after") || str("fact") || str("right") || "এখন"]
          : rawItems,
      leftTitle: str("leftTitle") || (str("myth") ? "ভুল ধারণা" : "আগে"),
      rightTitle: str("rightTitle") || (str("fact") ? "সত্যিটা" : "এখন"),
      chartData,
      ctaText: str("button") || str("handle") || str("url") || (template === "cta-outro" ? "chefmizan.cyou" : undefined),
      spokenWords,
      codexId,
      showMainAnimation: true,
    });
  }

  if (scenes.length === 0) {
    return {
      scenes: [],
      fixedCount,
      wordCountMatched: 0,
      error: "সঠিক Loom / Studio কোড পাওয়া যায়নি। AI-এর দেওয়া পুরো ```text কোড বক্সটি কপি করে এখানে পেস্ট করুন।",
    };
  }

  return {
    scenes,
    fixedCount,
    wordCountMatched: matchedWords || wordList.length,
  };
}
