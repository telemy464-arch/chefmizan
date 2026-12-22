import { NextResponse } from "next/server";
import { resolveCloudflareAccountIdFromToken } from "@/app/api/studio/cloudflare-verify/route";
import type { TimedWord } from "@/lib/studioLoomEngine";

interface WhisperWord {
  word?: string;
  start?: number;
  end?: number;
}

interface WhisperSegment {
  start?: number;
  end?: number;
  text?: string;
  words?: WhisperWord[];
}

interface WhisperResult {
  text?: string;
  word_count?: number;
  words?: WhisperWord[];
  segments?: WhisperSegment[];
  vtt?: string;
}

function parseVttToSegments(vtt: string): WhisperSegment[] {
  const segments: WhisperSegment[] = [];
  const blocks = vtt.replace(/\r/g, "").split(/\n\n+/);
  const timeRegex = /(\d{2}:)?(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(\d{2}:)?(\d{2}):(\d{2})[.,](\d{3})/;

  const toSec = (h: string | undefined, m: string, s: string, ms: string) => {
    const hrs = h ? parseInt(h.replace(":", ""), 10) : 0;
    return hrs * 3600 + parseInt(m, 10) * 60 + parseInt(s, 10) + parseInt(ms, 10) / 1000;
  };

  for (const block of blocks) {
    const lines = block.trim().split("\n");
    const timeIdx = lines.findIndex((l) => timeRegex.test(l));
    if (timeIdx === -1) continue;
    const m = lines[timeIdx].match(timeRegex);
    if (!m) continue;
    const start = toSec(m[1], m[2], m[3], m[4]);
    const end = toSec(m[5], m[6], m[7], m[8]);
    const text = lines
      .slice(timeIdx + 1)
      .join(" ")
      .replace(/<[^>]+>/g, "")
      .trim();
    if (text) {
      segments.push({ start, end, text });
    }
  }
  return segments;
}

function extractTimedWords(result: WhisperResult, audioDuration?: number): {
  transcript: string;
  words: TimedWord[];
} {
  const transcript = (result.text || "").trim();
  const rawWords: { word: string; start: number; end: number }[] = [];

  // 1. Direct word-level timestamps
  if (Array.isArray(result.words) && result.words.length > 0) {
    for (const w of result.words) {
      const txt = (w.word || "").trim();
      if (!txt) continue;
      const start = typeof w.start === "number" ? w.start : 0;
      const end = typeof w.end === "number" ? Math.max(start + 0.08, w.end) : start + 0.3;
      rawWords.push({ word: txt, start, end });
    }
  }

  // 2. Segment-level timestamps (or VTT fallback)
  if (rawWords.length === 0) {
    const segments =
      Array.isArray(result.segments) && result.segments.length > 0
        ? result.segments
        : result.vtt
          ? parseVttToSegments(result.vtt)
          : [];

    for (const seg of segments) {
      if (Array.isArray(seg.words) && seg.words.length > 0) {
        for (const w of seg.words) {
          const txt = (w.word || "").trim();
          if (!txt) continue;
          const start = typeof w.start === "number" ? w.start : seg.start || 0;
          const end = typeof w.end === "number" ? Math.max(start + 0.08, w.end) : start + 0.3;
          rawWords.push({ word: txt, start, end });
        }
        continue;
      }

      const segText = (seg.text || "").trim();
      if (!segText) continue;
      const tokens = segText.split(/\s+/).filter(Boolean);
      const segStart = typeof seg.start === "number" ? seg.start : 0;
      const segEnd =
        typeof seg.end === "number" && seg.end > segStart
          ? seg.end
          : segStart + Math.max(0.5, tokens.length * 0.38);

      const weights = tokens.map((t) => Math.max(2, t.length));
      const sumW = weights.reduce((a, b) => a + b, 0) || 1;
      let cursor = segStart;
      for (let i = 0; i < tokens.length; i++) {
        const dur = ((weights[i] / sumW) * (segEnd - segStart));
        rawWords.push({
          word: tokens[i],
          start: Math.round(cursor * 100) / 100,
          end: Math.round((cursor + dur) * 100) / 100,
        });
        cursor += dur;
      }
    }
  }

  // 3. Transcript-only fallback
  if (rawWords.length === 0 && transcript) {
    const tokens = transcript.split(/\s+/).filter(Boolean);
    const total = audioDuration && audioDuration > 1 ? audioDuration : Math.max(4, tokens.length * 0.42);
    const perWord = total / Math.max(1, tokens.length);
    tokens.forEach((word, i) => {
      rawWords.push({
        word,
        start: Math.round(i * perWord * 100) / 100,
        end: Math.round((i + 1) * perWord * 100) / 100,
      });
    });
  }

  const words: TimedWord[] = rawWords.map((w, idx) => ({
    index: idx + 1,
    start: Math.max(0, Math.round(w.start * 100) / 100),
    end: Math.max(w.start + 0.06, Math.round(w.end * 100) / 100),
    word: w.word,
  }));

  return {
    transcript: transcript || words.map((w) => w.word).join(" "),
    words,
  };
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File | null;
    const apiToken = String(formData.get("apiToken") || "").trim();
    const durationRaw = Number(formData.get("audioDuration") || 0);
    const audioDuration = Number.isFinite(durationRaw) && durationRaw > 0 ? durationRaw : undefined;

    if (!audioFile) {
      return NextResponse.json(
        { success: false, message: "অডিও ফাইল পাওয়া যায়নি।" },
        { status: 400 }
      );
    }

    if (!apiToken) {
      return NextResponse.json(
        { success: false, message: "Cloudflare API Token দিতে হবে।" },
        { status: 400 }
      );
    }

    // Keep payload within serverless limits (~12MB max)
    if (audioFile.size > 12 * 1024 * 1024) {
      return NextResponse.json(
        {
          success: false,
          message: "অডিও ফাইল ১২ MB-এর বেশি। ছোট MP3 ফাইল আপলোড করলে Whisper AI দ্রুত সিঙ্ক করতে পারবে।",
        },
        { status: 400 }
      );
    }

    const resolved = await resolveCloudflareAccountIdFromToken(apiToken);
    if (!resolved.accountId) {
      return NextResponse.json(
        { success: false, message: resolved.error || "Invalid Cloudflare API Token." },
        { status: 400 }
      );
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString("base64");
    const accountId = encodeURIComponent(resolved.accountId);

    // Try Whisper Large v3 Turbo first (best Bengali + English accuracy + segment/word timestamps)
    let whisperResult: WhisperResult | null = null;
    let usedModel = "@cf/openai/whisper-large-v3-turbo";

    const turboRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/openai/whisper-large-v3-turbo`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          audio: base64Audio,
          task: "transcribe",
        }),
      }
    );

    const turboJson = await turboRes.json().catch(() => null);
    if (turboRes.ok && turboJson?.success && turboJson?.result) {
      whisperResult = turboJson.result as WhisperResult;
    } else {
      // Fallback to standard @cf/openai/whisper with raw binary audio
      usedModel = "@cf/openai/whisper";
      const stdRes = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/openai/whisper`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiToken}`,
            "Content-Type": "application/octet-stream",
          },
          body: arrayBuffer,
        }
      );
      const stdJson = await stdRes.json().catch(() => null);
      if (stdRes.ok && stdJson?.success && stdJson?.result) {
        whisperResult = stdJson.result as WhisperResult;
      } else {
        const msg =
          turboJson?.errors?.[0]?.message ||
          stdJson?.errors?.[0]?.message ||
          `Cloudflare Whisper HTTP ${turboRes.status}`;
        return NextResponse.json({ success: false, message: msg }, { status: 400 });
      }
    }

    const { transcript, words } = extractTimedWords(whisperResult, audioDuration);
    const neuronsUsed = Math.max(45, Math.round((audioDuration || 30) * 1.6));

    return NextResponse.json({
      success: true,
      transcript,
      words,
      model: usedModel,
      neuronsUsed,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Audio transcription failed.",
      },
      { status: 500 }
    );
  }
}
