import { NextResponse } from "next/server";
import type { StudioScene, SceneTemplateType } from "@/data/studioTemplates";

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
]);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { script, accountId, apiToken, audioDuration } = body as {
      script?: string;
      accountId?: string;
      apiToken?: string;
      audioDuration?: number;
    };

    if (!script || !script.trim()) {
      return NextResponse.json(
        { success: false, message: "Please enter a script first." },
        { status: 400 }
      );
    }

    if (!accountId?.trim() || !apiToken?.trim()) {
      return NextResponse.json(
        { success: false, message: "Cloudflare Account ID and API Token are required." },
        { status: 400 }
      );
    }

    const cleanAccountId = accountId.trim();
    const cleanToken = apiToken.trim();

    const systemPrompt = `You are an expert SaaS Motion Graphics Director.
Convert the user's video script (which may be in Bengali or English — preserve the exact input language!) into a JSON array of 4 to 8 animated scenes.

Available templates (choose varied templates, start with "hero-title" and end with "cta-outro"):
- "hero-title": { badge, headline, subtitle }
- "kinetic-text": { badge, headline, subtitle }
- "stat-counter": { badge, headline, statValue (short like "10x" or "95%"), statLabel }
- "feature-cards": { badge, headline, items (array of 3 short strings) }
- "bar-chart": { badge, headline, chartData (array of 3 objects: { label, value (10-100) }) }
- "comparison": { badge, headline, leftTitle, rightTitle, items (array of 2 strings: [beforeText, afterText]) }
- "checklist": { badge, headline, items (array of 3 short strings) }
- "quote-spotlight": { badge, headline, subtitle }
- "timeline-steps": { badge, headline, items (array of 3 short step strings) }
- "cta-outro": { badge, headline, subtitle, ctaText }

Return ONLY valid raw JSON (no markdown fences, no commentary):
{ "scenes": [ { "template": "hero-title", "duration": 4, "badge": "...", "headline": "...", "subtitle": "..." } ] }`;

    const cfEndpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
      cleanAccountId
    )}/ai/run/@cf/meta/llama-3.1-8b-instruct`;

    const cfRes = await fetch(cfEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cleanToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Script:\n${script.trim()}\n${
              audioDuration ? `Target total video duration: ~${Math.round(audioDuration)} seconds.` : ""
            }`,
          },
        ],
        max_tokens: 1800,
        temperature: 0.4,
      }),
    });

    const cfJson = await cfRes.json().catch(() => null);

    if (!cfRes.ok || !cfJson?.success) {
      const errDetail =
        cfJson?.errors?.[0]?.message ||
        `Cloudflare API returned HTTP ${cfRes.status}. Verify your Account ID and Workers AI API Token.`;
      return NextResponse.json({ success: false, message: errDetail }, { status: 400 });
    }

    const rawText: string =
      typeof cfJson?.result?.response === "string"
        ? cfJson.result.response
        : JSON.stringify(cfJson?.result?.response || "");

    // Extract JSON object from model response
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
      return {
        id: `cf-scene-${Date.now()}-${idx}`,
        template: tpl,
        duration:
          typeof s.duration === "number" && s.duration >= 1.5 && s.duration <= 20
            ? Math.round(s.duration * 10) / 10
            : 4.5,
        badge: s.badge || `SCENE 0${idx + 1}`,
        headline: s.headline || "Untitled Scene",
        subtitle: s.subtitle,
        statValue: s.statValue,
        statLabel: s.statLabel,
        items: Array.isArray(s.items) ? s.items.slice(0, 4).map(String) : undefined,
        leftTitle: s.leftTitle,
        rightTitle: s.rightTitle,
        chartData: Array.isArray(s.chartData)
          ? s.chartData.slice(0, 4).map((d) => ({
              label: String(d.label || "Item"),
              value: Math.max(5, Math.min(100, Number(d.value) || 50)),
            }))
          : undefined,
        ctaText: s.ctaText,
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

    return NextResponse.json({ success: true, scenes, engine: "Cloudflare Workers AI" });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to generate scenes.",
      },
      { status: 500 }
    );
  }
}
