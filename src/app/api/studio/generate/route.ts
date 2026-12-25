import { NextResponse } from "next/server";
import {
  detectMoodFromText,
  type StudioScene,
  type SceneTemplateType,
  type VisualCharacterType,
  type CharacterMood,
} from "@/data/studioTemplates";
import { resolveCloudflareAccountIdFromToken } from "@/app/api/studio/cloudflare-verify/route";
import type { TimedWord } from "@/lib/studioLoomEngine";

const VALID_TEMPLATES = new Set<SceneTemplateType>([
  "hero-title",
  "kinetic-text",
  "stat-counter",
  "feature-cards",
  "bar-chart",
  "comparison",
  "checklist",
  "quote-spotlight",
  "timeline-steps",
  "cta-outro",
  "orbit-effect",
  "chat-takeover",
  "frame-escape",
  "snap-zoom",
  "checklist-pop",
  "headline-stack",
  "zoom-portal",
  "growth-curve",
  "studio-reveal",
  "b-roll-overlay",
  "paper-cutout",
  "dolly-zoom",
  "magazine-cover",
  "liquid-glass",
  "zoom-through-cut",
  "green-screen",
  "frame-break",
  "digital-zoom",
  "phone-mockup",
]);

const VALID_CHARACTERS = new Set<VisualCharacterType>([
  "none",
  "bot",
  "creator",
  "rocket",
  "brain",
  "trophy",
  "custom",
]);

const VALID_MOODS = new Set<CharacterMood>([
  "explaining",
  "excited",
  "curious",
  "warning",
  "celebrating",
]);

function cleanEmotionTags(text: string): string {
  return text.replace(/\[[^\]]+\]/g, "").replace(/\s+/g, " ").trim();
}

interface RawAIScene extends Partial<StudioScene> {
  startWord?: number;
  endWord?: number;
}

/**
 * Resilient JSON parser for LLM responses:
 * 1. Strips code fences & fixes common LLM JSON typos (trailing commas, missing commas between objects)
 * 2. If the response was truncated mid-array, scans and recovers every complete scene object cleanly.
 */
function repairAndParseScenesJson(rawText: string): {
  videoCharacter?: VisualCharacterType;
  scenes: RawAIScene[];
} | null {
  const cleaned = rawText
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();

  const tryParse = (candidate: string) => {
    try {
      const obj = JSON.parse(candidate) as {
        videoCharacter?: VisualCharacterType;
        scenes?: RawAIScene[];
      };
      if (Array.isArray(obj?.scenes) && obj.scenes.length > 0) {
        return { videoCharacter: obj.videoCharacter, scenes: obj.scenes };
      }
    } catch {
      // fall through to repair
    }
    return null;
  };

  // Attempt 1: direct match
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    const direct = tryParse(jsonMatch[0]);
    if (direct) return direct;

    // Attempt 2: repair trailing commas, missing commas between objects/props, and smart quotes
    const repaired = jsonMatch[0]
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/,\s*([}\]])/g, "$1")
      .replace(/\}\s*\{/g, "},{")
      .replace(/"\s*\n\s*"/g, '",\n"');

    const parsedRepaired = tryParse(repaired);
    if (parsedRepaired) return parsedRepaired;
  }

  // Attempt 3: brace-balanced extraction of every complete scene object inside "scenes": [...]
  const scenesIdx = cleaned.indexOf('"scenes"');
  const startScan = scenesIdx >= 0 ? cleaned.indexOf("[", scenesIdx) : cleaned.indexOf("[");
  if (startScan === -1) return null;

  const recovered: RawAIScene[] = [];
  let inString = false;
  let escapeNext = false;
  let depth = 0;
  let objStart = -1;

  for (let i = startScan + 1; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (escapeNext) {
      escapeNext = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escapeNext = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (ch === "{") {
      if (depth === 0) objStart = i;
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0 && objStart !== -1) {
        const chunk = cleaned
          .slice(objStart, i + 1)
          .replace(/,\s*([}\]])/g, "$1");
        try {
          const item = JSON.parse(chunk) as RawAIScene;
          if (item && typeof item === "object" && (item.headline || item.template)) {
            recovered.push(item);
          }
        } catch {
          // skip malformed individual object
        }
        objStart = -1;
      }
    }
  }

  if (recovered.length === 0) return null;
  const charMatch = cleaned.match(/"videoCharacter"\s*:\s*"([^"]+)"/);
  return {
    videoCharacter: charMatch?.[1] as VisualCharacterType | undefined,
    scenes: recovered,
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { script, apiToken, audioDuration, timedWords, consistentCharacter } = body as {
      script?: string;
      apiToken?: string;
      audioDuration?: number;
      timedWords?: TimedWord[];
      consistentCharacter?: VisualCharacterType | "auto";
    };

    if (!script || !script.trim()) {
      return NextResponse.json(
        { success: false, message: "Please enter a script first." },
        { status: 400 }
      );
    }

    if (!apiToken?.trim()) {
      return NextResponse.json(
        { success: false, message: "Cloudflare API Token দিতে হবে।" },
        { status: 400 }
      );
    }

    const cleanToken = apiToken.trim();

    // Auto-detect Cloudflare Account ID from the API Token (/accounts + /memberships)
    const resolved = await resolveCloudflareAccountIdFromToken(cleanToken);
    if (!resolved.accountId) {
      return NextResponse.json(
        { success: false, message: resolved.error || "Invalid Cloudflare API Token." },
        { status: 400 }
      );
    }

    const cleanAccountId = resolved.accountId;
    const cleanedScript = cleanEmotionTags(script);
    const hasTimedWords = Array.isArray(timedWords) && timedWords.length > 0;
    const wordCount = hasTimedWords
      ? timedWords.length
      : cleanedScript.split(/\s+/).filter(Boolean).length;
    const targetSceneCount = Math.max(6, Math.min(18, Math.round(wordCount / 10)));

    const wordListBlock = hasTimedWords
      ? timedWords
          .map((w) => `${w.index} [${w.start.toFixed(2)}s-${w.end.toFixed(2)}s] ${w.word}`)
          .join("\n")
      : "";

    const characterRule =
      consistentCharacter && consistentCharacter !== "auto"
        ? `LOCKED VIDEO CHARACTER: "${consistentCharacter}" — You MUST use this EXACT same character for the whole video (never switch characters!). Only change "characterMood" per scene ("curious", "warning", "explaining", "excited", "celebrating") to match the voice emotion.`
        : `CHARACTER CONSISTENCY: Pick ONE single recurring host character ("creator" or "bot") in top-level "videoCharacter" and keep that SAME character across the entire video so the audience sees 100% character consistency. Only change "characterMood" per scene ("curious", "warning", "explaining", "excited", "celebrating") to match the voice emotion!`;

    const systemPrompt = `You are an elite Motion Graphics Director for Bengali & English voice-over videos.
Your #1 job is 100% VOICE-OVER SYNC: every visual, table, number, headline, and character mood MUST match the EXACT words spoken during that scene's word range!

Plan ${targetSceneCount} tightly-paced visual scenes covering ALL words from word 1 to word ${wordCount} with ZERO gaps and ZERO overlaps.

CRITICAL RULES:
1. WORD-LOCKED TIMING: Every scene MUST include integer "startWord" and "endWord" (1-based).
   - Scene 1 starts at startWord: 1.
   - Each next scene starts at previous endWord + 1.
   - Last scene ends at endWord: ${wordCount}.
   - Break scenes at sentence endings or pauses (look at timestamp gaps!).
2. VISUAL MUST MATCH SPOKEN WORDS 100%:
   - NEVER put the full spoken sentence in "headline"! Subtitles already show every word.
   - "headline" MUST be a short 1–4 word keyword summary extracted DIRECTLY from the words inside [startWord..endWord] in the SAME language (Bengali/English mix).
   - NEVER use the same template twice in a row. Pick the EXACT template for what is being spoken in [startWord..endWord]:
     * Opening hook -> "hero-title"
     * Question ("কেন?", "কিভাবে?", "জানেন?") -> "quote-spotlight"
     * Comparison / Before vs After / Free vs Pro / Price table -> "comparison" (MUST fill "leftTitle", "rightTitle", and "tableRows": [{"label":"...","colA":"...","colB":"..."}] extracted from the script!)
     * Numbers / Stats / Percentages / Price ("৯৯ টাকা", "৯৫%", "১ মিনিট") -> "stat-counter" (fill "statValue" + "statLabel" from those exact spoken words!)
     * Data / Multiple numbers compared -> "bar-chart" (fill "chartData": [{"label":"...","value":80}])
     * AI / ChatGPT / Claude / Prompt / Smart AI -> "chat-takeover" (fill "badge" + "items": ["short prompt", "short AI reply"])
     * 3 steps / First-Second-Third / List of items -> "feature-cards" or "checklist-pop" or "timeline-steps" (fill "items": 3 short phrases directly from the spoken words!)
     * Voice / Audio / Mic / Sound -> "orbit-effect"
     * Style / 3D / Templates / System -> "liquid-glass"
     * Timeline / Edit / Download / HD / Tool -> "studio-reveal"
     * Comment / Share / DM / Follow / Website CTA (last scene) -> "phone-mockup" or "cta-outro" (fill "ctaText" from the spoken CTA!)
3. ${characterRule}

Return ONLY valid raw JSON (no markdown fences, no commentary):
{
  "videoCharacter": "${consistentCharacter && consistentCharacter !== "auto" ? consistentCharacter : "creator"}",
  "scenes": [
    {
      "startWord": 1,
      "endWord": 12,
      "template": "hero-title",
      "badge": "HOOK",
      "headline": "১ মিনিটে মোশন ভিডিও",
      "subtitle": "এডিটিং ছাড়াই প্রো আউটপুট",
      "emoji": "🎬",
      "characterMood": "excited"
    }
  ]
}`;

    const userContent = hasTimedWords
      ? `Total audio duration: ${Math.round(audioDuration || timedWords[timedWords.length - 1].end)}s. Total words: ${wordCount}.\nTIMED WORD LIST (lock every scene's startWord..endWord strictly to these words):\n${wordListBlock}`
      : `Full Script (${wordCount} words, target ~${targetSceneCount} scenes${
          audioDuration ? `, total audio duration: ${Math.round(audioDuration)}s` : ""
        }):\n${cleanedScript}`;

    const models = [
      "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
      "@cf/meta/llama-3.1-8b-instruct",
      "@cf/meta/llama-3-8b-instruct",
    ];

    let cfJson: {
      success?: boolean;
      result?: {
        response?: unknown;
        usage?: { prompt_tokens?: number; completion_tokens?: number };
      };
      errors?: { message?: string }[];
    } | null = null;
    let lastStatus = 500;
    let usedModel = models[0];

    for (const model of models) {
      usedModel = model;
      const cfEndpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
        cleanAccountId
      )}/ai/run/${model}`;
      const cfRes = await fetch(cfEndpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cleanToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userContent },
          ],
          max_tokens: 4096,
          temperature: 0.3,
        }),
      });
      lastStatus = cfRes.status;
      const parsedRes = await cfRes.json().catch(() => null);
      if (cfRes.ok && parsedRes?.success) {
        cfJson = parsedRes;
        break;
      }
      cfJson = parsedRes;
    }

    if (!cfJson?.success) {
      const errDetail =
        cfJson?.errors?.[0]?.message ||
        `Cloudflare API returned HTTP ${lastStatus}. Verify your Workers AI API Token.`;
      return NextResponse.json({ success: false, message: errDetail }, { status: 400 });
    }

    const rawText: string =
      typeof cfJson?.result?.response === "string"
        ? cfJson.result.response
        : JSON.stringify(cfJson?.result?.response || "");

    const usage = cfJson?.result?.usage;
    const estPromptTokens =
      usage?.prompt_tokens || Math.ceil((systemPrompt.length + userContent.length) / 4);
    const estCompletionTokens = usage?.completion_tokens || Math.ceil(rawText.length / 4);
    const neuronsUsed = Math.max(
      120,
      Math.round((estPromptTokens / 1000) * 28 + (estCompletionTokens / 1000) * 82)
    );

    const parsed = repairAndParseScenesJson(rawText);
    if (!parsed || !Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
      return NextResponse.json(
        { success: false, message: "AI returned an unexpected format. Please try again." },
        { status: 502 }
      );
    }

    // Enforce 100% Global Character Consistency across ALL scenes
    const resolvedGlobalChar: VisualCharacterType =
      consistentCharacter && consistentCharacter !== "auto" && VALID_CHARACTERS.has(consistentCharacter)
        ? consistentCharacter
        : parsed.videoCharacter && VALID_CHARACTERS.has(parsed.videoCharacter)
          ? parsed.videoCharacter
          : "creator";

    // Build scenes & strictly lock startWord..endWord onto real timedWords with ZERO gaps/overlaps
    const totalScenes = parsed.scenes.length;
    let wordCursor = 1; // 1-based

    let scenes: StudioScene[] = parsed.scenes.map((s, idx) => {
      const tpl: SceneTemplateType =
        s.template && VALID_TEMPLATES.has(s.template) ? s.template : "kinetic-text";

      let spokenSlice: TimedWord[] | undefined;
      let exactDuration =
        typeof s.duration === "number" && s.duration >= 1.2 && s.duration <= 15
          ? Math.round(s.duration * 10) / 10
          : 3.6;

      if (hasTimedWords && timedWords) {
        const isLast = idx === totalScenes - 1;
        const startIdx = Math.min(timedWords.length, Math.max(1, wordCursor));
        let endIdx: number;

        if (isLast) {
          endIdx = timedWords.length;
        } else if (typeof s.endWord === "number" && s.endWord >= startIdx) {
          endIdx = Math.min(timedWords.length - (totalScenes - 1 - idx), Math.round(s.endWord));
        } else {
          const avgRemaining = Math.max(
            1,
            Math.round((timedWords.length - startIdx + 1) / (totalScenes - idx))
          );
          endIdx = Math.min(timedWords.length, startIdx + avgRemaining - 1);
        }

        endIdx = Math.max(startIdx, endIdx);
        wordCursor = endIdx + 1;

        spokenSlice = timedWords.slice(startIdx - 1, endIdx);
        const startTime = idx === 0 ? 0 : timedWords[startIdx - 1].start;
        const nextWord = timedWords[endIdx];
        const endTime = isLast
          ? Math.max(timedWords[endIdx - 1].end, audioDuration || timedWords[endIdx - 1].end)
          : nextWord
            ? nextWord.start
            : timedWords[endIdx - 1].end;

        exactDuration = Math.max(1.0, Math.round((endTime - startTime) * 100) / 100);
      }

      const spokenText = spokenSlice?.map((w) => w.word).join(" ") || s.headline || "";
      const mood: CharacterMood =
        s.characterMood && VALID_MOODS.has(s.characterMood)
          ? s.characterMood
          : detectMoodFromText(spokenText);

      const cleanTableRows = Array.isArray(s.tableRows)
        ? s.tableRows
            .slice(0, 4)
            .map((r) => ({
              label: cleanEmotionTags(String(r.label || "বৈশিষ্ট্য")),
              colA: cleanEmotionTags(String(r.colA || "আগে")),
              colB: cleanEmotionTags(String(r.colB || "এখন")),
            }))
        : undefined;

      return {
        id: `cf-scene-${Date.now()}-${idx}`,
        template: tpl,
        emoji: typeof s.emoji === "string" && s.emoji.trim() ? s.emoji.trim().slice(0, 4) : "✨",
        character: resolvedGlobalChar,
        characterMood: mood,
        duration: exactDuration,
        badge: s.badge ? cleanEmotionTags(String(s.badge)) : `SCENE 0${idx + 1}`,
        headline: cleanEmotionTags(String(s.headline || "অ্যানিমেটেড সিন")),
        subtitle: s.subtitle ? cleanEmotionTags(String(s.subtitle)) : undefined,
        statValue: s.statValue ? String(s.statValue) : undefined,
        statLabel: s.statLabel ? cleanEmotionTags(String(s.statLabel)) : undefined,
        items: Array.isArray(s.items)
          ? s.items.slice(0, 4).map((x) => cleanEmotionTags(String(x)))
          : undefined,
        leftTitle: s.leftTitle ? cleanEmotionTags(String(s.leftTitle)) : undefined,
        rightTitle: s.rightTitle ? cleanEmotionTags(String(s.rightTitle)) : undefined,
        tableRows: cleanTableRows,
        chartData: Array.isArray(s.chartData)
          ? s.chartData.slice(0, 4).map((d) => ({
              label: String(d.label || "Item"),
              value: Math.max(5, Math.min(100, Number(d.value) || 50)),
            }))
          : undefined,
        ctaText: s.ctaText ? cleanEmotionTags(String(s.ctaText)) : undefined,
        spokenWords: spokenSlice,
        showMainAnimation: true,
      };
    });

    // Only scale durations if timedWords were not provided
    if (!hasTimedWords && audioDuration && audioDuration > 2) {
      const sum = scenes.reduce((acc, s) => acc + s.duration, 0);
      if (sum > 0) {
        const ratio = audioDuration / sum;
        scenes = scenes.map((s) => ({
          ...s,
          duration: Math.max(1.5, Math.round(s.duration * ratio * 10) / 10),
        }));
      }
    }

    return NextResponse.json({
      success: true,
      scenes,
      videoCharacter: resolvedGlobalChar,
      neuronsUsed,
      model: usedModel,
      engine: "Cloudflare Workers AI",
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Unexpected server error.",
      },
      { status: 500 }
    );
  }
}
