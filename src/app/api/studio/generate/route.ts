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

    const systemPrompt = `You are an expert Motion Graphics & Visual Storytelling Director.
Convert the user's video script (which may be in Bengali or English — preserve the exact input language, and REMOVE any bracketed stage directions like [curious], [serious], [pause] from headlines!) into a JSON array of 5 to 10 vivid animated scenes.

Available templates (choose varied visual templates, start with "hero-title" or "studio-reveal" and end with "cta-outro"):
- "hero-title", "studio-reveal", "kinetic-text", "headline-stack"
- "stat-counter", "bar-chart", "growth-curve"
- "feature-cards", "checklist", "checklist-pop", "timeline-steps"
- "comparison", "quote-spotlight", "paper-cutout", "magazine-cover"
- "orbit-effect", "chat-takeover", "phone-mockup", "liquid-glass"
- "snap-zoom", "zoom-portal", "dolly-zoom", "frame-escape", "frame-break", "digital-zoom"
- "cta-outro"

For EVERY scene include:
- "emoji": a single expressive emoji matching the scene (e.g. "🚀", "🤖", "🔥", "💡", "🎬", "📈", "💰", "⚡", "🧠", "🎯", "🎉")
- "character": one of "bot", "creator", "rocket", "brain", "trophy", or "none"
- "headline": punchy 2-6 word title (NO [tags])
- "subtitle": short supporting line

Return ONLY valid raw JSON (no markdown fences, no commentary):
{ "scenes": [ { "template": "hero-title", "duration": 4, "badge": "HOOK", "emoji": "🚀", "character": "creator", "headline": "...", "subtitle": "..." } ] }`;

    const userContent = `Script:\n${cleanEmotionTags(script)}\n${
      audioDuration
        ? `Target total video duration: ~${Math.round(audioDuration)} seconds.`
        : ""
    }`;

    const models = [
      "@cf/meta/llama-3.1-8b-instruct",
      "@cf/meta/llama-3-8b-instruct",
    ];

    let cfJson: {
      success?: boolean;
      result?: { response?: unknown; usage?: { prompt_tokens?: number; completion_tokens?: number } };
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
          max_tokens: 2000,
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

    // Compute realistic Cloudflare Workers AI neuron usage from token counts
    const usage = cfJson?.result?.usage;
    const estPromptTokens =
      usage?.prompt_tokens || Math.ceil((systemPrompt.length + userContent.length) / 4);
    const estCompletionTokens = usage?.completion_tokens || Math.ceil(rawText.length / 4);
    // Llama 3.1 8B Workers AI pricing: ~25.6 neurons / 1k input tokens, ~75.1 neurons / 1k output tokens
    const neuronsUsed = Math.max(
      95,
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
        s.character && VALID_CHARACTERS.has(s.character) ? s.character : "bot";
      return {
        id: `cf-scene-${Date.now()}-${idx}`,
        template: tpl,
        emoji: typeof s.emoji === "string" && s.emoji.trim() ? s.emoji.trim().slice(0, 4) : "✨",
        character: char,
        duration:
          typeof s.duration === "number" && s.duration >= 1.5 && s.duration <= 20
            ? Math.round(s.duration * 10) / 10
            : 4.5,
        badge: s.badge ? cleanEmotionTags(String(s.badge)) : `SCENE 0${idx + 1}`,
        headline: cleanEmotionTags(String(s.headline || "অ্যানিমেটেড সিন")),
        subtitle: s.subtitle ? cleanEmotionTags(String(s.subtitle)) : undefined,
        statValue: s.statValue,
        statLabel: s.statLabel,
        items: Array.isArray(s.items)
          ? s.items.slice(0, 4).map((x) => cleanEmotionTags(String(x)))
          : undefined,
        leftTitle: s.leftTitle,
        rightTitle: s.rightTitle,
        chartData: Array.isArray(s.chartData)
          ? s.chartData.slice(0, 4).map((d) => ({
              label: String(d.label || "Item"),
              value: Math.max(5, Math.min(100, Number(d.value) || 50)),
            }))
          : undefined,
        ctaText: s.ctaText,
        showMainAnimation: true,
      };
    });

    if (audioDuration && audioDuration > 2) {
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
