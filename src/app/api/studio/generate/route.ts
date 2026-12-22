import { NextResponse } from "next/server";
import type {
  StudioScene,
  SceneTemplateType,
  VisualCharacterType,
} from "@/data/studioTemplates";
import { resolveCloudflareAccountIdFromToken } from "@/app/api/studio/cloudflare-verify/route";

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
]);

function cleanEmotionTags(text: string): string {
  return text.replace(/\[[^\]]+\]/g, "").replace(/\s+/g, " ").trim();
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { script, apiToken, audioDuration } = body as {
      script?: string;
      apiToken?: string;
      audioDuration?: number;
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
    const wordCount = cleanedScript.split(/\s+/).filter(Boolean).length;
    const targetSceneCount = Math.max(6, Math.min(18, Math.round(wordCount / 9)));

    const systemPrompt = `You are an elite Motion Graphics Director (like After Effects / Remotion explainer studios).
Carefully analyze the user's ENTIRE script and plan ${targetSceneCount} distinct, tightly-paced visual scenes (each 2.5–5.5 seconds) covering the WHOLE script from start to finish.

CRITICAL VISUAL RULES:
1. NEVER put the full spoken sentence in "headline"! The bottom captions already show every spoken word. Every "headline" MUST be a SHORT, PUNCHY 1–4 word visual keyword phrase in the SAME language as the script (preserve Bengali/English mix naturally). Remove any [curious]/[serious]/[pause] tags.
2. NEVER use the same template twice in a row! Match EVERY template to the exact meaning of what is spoken:
   - Opening hook / bold intro -> "hero-title" (block wipe reveal; set headline + short subtitle)
   - Question to viewer ("চাও?", "পারছো না?", "কেন?") -> "quote-spotlight" (big pulsing ? radar rings; headline = short question)
   - 2-4 items / list / steps ("Character, Voice, Caption" or "Script, Voice, Scene, Render") -> "checklist-pop" or "checklist" (elevated card with sequential popping items array!)
   - Number / stat / count ("95%", "10x", "৩টি", "২") -> "stat-counter" (animated circular ring + big statValue + short headline)
   - Asking AI / ChatGPT / Claude / Gemini -> "chat-takeover" (AI chat window! set badge="Claude" or "ChatGPT", items=["user prompt (3-6 words)", "short AI reply (1-3 words)"])
   - Feature / Tool / File / Preset highlight -> "studio-reveal" (glossy shining button or spotlight card; short 1-3 word headline)
   - Voice / Audio / Mic / Podcast / Sound -> "orbit-effect" (glowing mic + animated audio waveform bars!)
   - 2-word or 2-part concept ("Remotion Template", "Before / After") -> "headline-stack" (two stacked outlined cards; set leftTitle + rightTitle or 2-word headline)
   - Key technique / word-by-word / underline emphasis -> "kinetic-text" (framed card with animated dual-color hand-drawn underline)
   - Style / 3D / System / Architecture -> "liquid-glass" (floating 3D isometric cubes above bold headline!)
   - 3 audiences / 3 benefits ("Faceless Channel", "Motivational Page", "নতুন Creator") -> "feature-cards" (3 side-by-side numbered 01/02/03 cards popping in sequentially; items = 3 short labels)
   - Creator / Profile / Identity / Consistent Brand -> "paper-cutout" (verified creator profile pill with avatar & blue checkmark!)
   - Call to Action / DM / Follow / Instagram / Link -> "phone-mockup" (smartphone DM frame with top header & popping message) or "cta-outro"
3. Give every scene a fitting "emoji" (1 emoji) and "character" ("none" for clean minimalist cards, or "creator"/"bot"/"rocket"/"brain"/"trophy").

Return ONLY valid raw JSON (no markdown fences, no extra text):
{
  "scenes": [
    {
      "template": "hero-title",
      "duration": 3.8,
      "badge": "HOOK",
      "headline": "অ্যানিমেটেড ভিডিও",
      "subtitle": "মোটিভেশনাল স্টাইল",
      "emoji": "🎬",
      "character": "none"
    }
  ]
}`;

    const userContent = `Full Script (${wordCount} words, target ~${targetSceneCount} scenes${
      audioDuration ? `, total audio duration: ${Math.round(audioDuration)}s` : ""
    }):\n${cleanedScript}`;

    const models = [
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

    for (const model of models) {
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
          max_tokens: 2800,
          temperature: 0.45,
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
      110,
      Math.round((estPromptTokens / 1000) * 26 + (estCompletionTokens / 1000) * 76)
    );

    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { success: false, message: "AI returned an unexpected format. Please try again." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(jsonMatch[0]) as { scenes?: Partial<StudioScene>[] };
    if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
      return NextResponse.json(
        { success: false, message: "AI did not return any scenes. Please retry." },
        { status: 502 }
      );
    }

    let scenes: StudioScene[] = parsed.scenes.map((s, idx) => {
      const tpl: SceneTemplateType =
        s.template && VALID_TEMPLATES.has(s.template) ? s.template : "kinetic-text";
      const char: VisualCharacterType =
        s.character && VALID_CHARACTERS.has(s.character) ? s.character : "none";
      return {
        id: `cf-scene-${Date.now()}-${idx}`,
        template: tpl,
        emoji: typeof s.emoji === "string" && s.emoji.trim() ? s.emoji.trim().slice(0, 4) : "✨",
        character: char,
        duration:
          typeof s.duration === "number" && s.duration >= 1.5 && s.duration <= 15
            ? Math.round(s.duration * 10) / 10
            : 3.8,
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
        chartData: Array.isArray(s.chartData)
          ? s.chartData.slice(0, 4).map((d) => ({
              label: String(d.label || "Item"),
              value: Math.max(5, Math.min(100, Number(d.value) || 50)),
            }))
          : undefined,
        ctaText: s.ctaText ? cleanEmotionTags(String(s.ctaText)) : undefined,
        showMainAnimation: true,
      };
    });

    if (audioDuration && audioDuration > 2) {
      const sum = scenes.reduce((acc, s) => acc + s.duration, 0);
      if (sum > 0) {
        const ratio = audioDuration / sum;
        scenes = scenes.map((s) => ({
          ...s,
          duration: Math.max(1.8, Math.round(s.duration * ratio * 10) / 10),
        }));
      }
    }

    return NextResponse.json({
      success: true,
      scenes,
      neuronsUsed,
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
