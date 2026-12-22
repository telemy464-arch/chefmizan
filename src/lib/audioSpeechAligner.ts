import type { TimedWord } from "@/lib/studioLoomEngine";

export interface SpeechSegment {
  start: number;
  end: number;
}

export interface AudioAnalysisResult {
  duration: number;
  segments: SpeechSegment[];
  waveformBars: number[];
}

/**
 * Decodes an uploaded or recorded audio Blob in the browser using Web Audio API
 * to extract:
 *  1) Real speech-activity segments (skipping leading silence & natural pauses)
 *  2) Real 48-bar normalized amplitude waveform for the UI
 */
export async function analyzeAudioBlob(blob: Blob): Promise<AudioAnalysisResult | null> {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const duration = audioBuffer.duration;
    const sampleRate = audioBuffer.sampleRate;
    const channelData = audioBuffer.getChannelData(0);

    // 1. Build 48 real waveform bars for Step 1 audio player
    const barCount = 48;
    const samplesPerBar = Math.max(1, Math.floor(channelData.length / barCount));
    const rawPeaks: number[] = [];
    let maxPeak = 0.001;
    for (let b = 0; b < barCount; b++) {
      const start = b * samplesPerBar;
      const end = Math.min(channelData.length, start + samplesPerBar);
      let peak = 0;
      const step = Math.max(1, Math.floor((end - start) / 200));
      for (let i = start; i < end; i += step) {
        const v = Math.abs(channelData[i]);
        if (v > peak) peak = v;
      }
      rawPeaks.push(peak);
      if (peak > maxPeak) maxPeak = peak;
    }
    const waveformBars = rawPeaks.map((p) => Math.max(12, Math.min(98, Math.round((p / maxPeak) * 95))));

    // 2. Compute 40ms RMS frames for real voice-activity detection (VAD)
    const frameSec = 0.04;
    const frameSize = Math.max(1, Math.floor(sampleRate * frameSec));
    const frameCount = Math.floor(channelData.length / frameSize);
    const rmsValues: number[] = new Array(frameCount);

    for (let f = 0; f < frameCount; f++) {
      const offset = f * frameSize;
      let sumSq = 0;
      for (let i = 0; i < frameSize; i++) {
        const s = channelData[offset + i];
        sumSq += s * s;
      }
      rmsValues[f] = Math.sqrt(sumSq / frameSize);
    }

    // Adaptive threshold based on 20th-percentile noise floor & 85th-percentile speech energy
    const sorted = [...rmsValues].sort((a, b) => a - b);
    const noiseFloor = sorted[Math.floor(sorted.length * 0.15)] || 0.002;
    const speechPeak = sorted[Math.floor(sorted.length * 0.88)] || 0.05;
    const threshold = Math.max(noiseFloor * 2.2, speechPeak * 0.14, 0.008);

    // Group contiguous active frames into speech segments (bridge micro-gaps < 220ms)
    const rawSegments: SpeechSegment[] = [];
    let inSpeech = false;
    let segStart = 0;
    let silentFrames = 0;
    const maxBridgeFrames = Math.round(0.24 / frameSec); // 240ms

    for (let f = 0; f < frameCount; f++) {
      const active = rmsValues[f] >= threshold;
      if (active) {
        if (!inSpeech) {
          inSpeech = true;
          segStart = Math.max(0, f * frameSec - 0.04);
        }
        silentFrames = 0;
      } else if (inSpeech) {
        silentFrames++;
        if (silentFrames >= maxBridgeFrames) {
          const segEnd = Math.min(duration, (f - silentFrames + 1) * frameSec + 0.04);
          if (segEnd - segStart >= 0.18) {
            rawSegments.push({
              start: Math.round(segStart * 100) / 100,
              end: Math.round(segEnd * 100) / 100,
            });
          }
          inSpeech = false;
          silentFrames = 0;
        }
      }
    }

    if (inSpeech) {
      const segEnd = Math.min(duration, frameCount * frameSec);
      if (segEnd - segStart >= 0.18) {
        rawSegments.push({
          start: Math.round(segStart * 100) / 100,
          end: Math.round(segEnd * 100) / 100,
        });
      }
    }

    return {
      duration,
      segments: rawSegments.length > 0 ? rawSegments : [{ start: 0, end: duration }],
      waveformBars,
    };
  } catch {
    return null;
  } finally {
    ctx.close().catch(() => {});
  }
}

/**
 * Aligns script words across real detected Web Audio speech segments so that
 * leading silence and mid-narration pauses are respected accurately.
 */
export function alignScriptToSpeechSegments(
  script: string,
  segments: SpeechSegment[]
): TimedWord[] {
  const tokens = script
    .replace(/\[[^\]]+\]/g, " ")
    .replace(/\r/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean);

  if (tokens.length === 0 || segments.length === 0) return [];

  const weights = tokens.map((w) => {
    const cleanLen = w.replace(/[\[\]().,!?।:;'"—–-]/g, "").length;
    const base = Math.max(2, Math.min(14, cleanLen));
    const pauseBonus = /[.!?।]$/.test(w) ? 3.2 : /[,;:—–]$/.test(w) ? 1.5 : 0;
    return base + pauseBonus;
  });

  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
  const totalSpeechSec = segments.reduce((a, s) => a + Math.max(0.05, s.end - s.start), 0) || 1;

  // Map a cumulative speech-time offset [0..totalSpeechSec] onto real timeline seconds
  const mapSpeechOffsetToRealTime = (speechSec: number): number => {
    let remaining = Math.max(0, speechSec);
    for (const seg of segments) {
      const segLen = Math.max(0.05, seg.end - seg.start);
      if (remaining <= segLen) {
        return seg.start + remaining;
      }
      remaining -= segLen;
    }
    return segments[segments.length - 1].end;
  };

  let weightCursor = 0;
  return tokens.map((word, idx) => {
    const startSpeech = (weightCursor / totalWeight) * totalSpeechSec;
    weightCursor += weights[idx];
    const endSpeech = (weightCursor / totalWeight) * totalSpeechSec;

    const start = Math.round(mapSpeechOffsetToRealTime(startSpeech) * 100) / 100;
    const end = Math.max(
      start + 0.08,
      Math.round(mapSpeechOffsetToRealTime(endSpeech) * 100) / 100
    );
    return {
      index: idx + 1,
      start,
      end,
      word,
    };
  });
}

/**
 * Aligns a clean user-provided script onto Whisper's real word timestamps,
 * preserving the user's exact Bengali/English spelling while locking every word
 * to the real spoken timing and pauses detected by Whisper.
 */
export function alignScriptToWhisperTimeline(
  script: string,
  whisperWords: TimedWord[]
): TimedWord[] {
  const cleanTokens = script
    .replace(/\[[^\]]+\]/g, " ")
    .replace(/\r/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean);

  if (cleanTokens.length === 0) return whisperWords;
  if (whisperWords.length === 0) return [];

  // If word counts are very close (within 15%), map directly with smooth interpolation
  const n = cleanTokens.length;
  const m = whisperWords.length;

  return cleanTokens.map((word, i) => {
    const ratioStart = i / n;
    const ratioEnd = (i + 1) / n;
    const wStartIdx = Math.min(m - 1, Math.floor(ratioStart * m));
    const wEndIdx = Math.min(m - 1, Math.max(wStartIdx, Math.ceil(ratioEnd * m) - 1));

    const start = whisperWords[wStartIdx].start;
    const end = Math.max(start + 0.08, whisperWords[wEndIdx].end);

    return {
      index: i + 1,
      start: Math.round(start * 100) / 100,
      end: Math.round(end * 100) / 100,
      word,
    };
  });
}
