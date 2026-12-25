import {
  inferVisualsFromText,
  type CharacterMood,
  type StudioScene,
  type StudioTheme,
  type TextEffectType,
  type VisualCharacterType,
} from "@/data/studioTemplates";

const FONT_STACK =
  '"Noto Sans Bengali", "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeOutBack(t: number): number {
  const c = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

/**
 * Renders a headline using one of the 6 manual Text Animation Effects
 * (Quick Text Branding, Bouncing Title Block, Cinematic Text Lines,
 * Fast Bounce Stomp, Word-by-Word Pop, Glitch Typewriter).
 */
function drawAnimatedTextEffect(params: {
  ctx: CanvasRenderingContext2D;
  text: string;
  cx: number;
  cy: number;
  maxWidth: number;
  fontSize: number;
  theme: StudioTheme;
  effect: TextEffectType;
  elapsed: number;
  duration: number;
  scale: number;
  overrideColor?: string;
}) {
  const { ctx, text, cx, cy, maxWidth, fontSize, theme, effect, elapsed, duration, scale, overrideColor } = params;
  ctx.save();
  ctx.font = `800 ${fontSize}px ${FONT_STACK}`;
  const lines = wrapText(ctx, text, maxWidth, 3);
  const lineH = fontSize * 1.24;
  const startY = cy - ((lines.length - 1) * lineH) / 2;
  const fillCol = overrideColor || theme.textPrimary;

  if (effect === "quick-text-branding") {
    // Sleek accent sweep bar reveals crisp brand title
    const sweepT = easeOutCubic(elapsed / 0.55);
    const blockW = Math.min(maxWidth, Math.max(...lines.map((l) => ctx.measureText(l).width), 200 * scale) + 48 * scale);
    const blockH = lines.length * lineH + 24 * scale;

    // Sweeping vertical reveal bar
    if (elapsed < 0.7) {
      const barX = cx - blockW / 2 + blockW * sweepT;
      ctx.fillStyle = theme.primary;
      ctx.fillRect(barX - 8 * scale, cy - blockH / 2, 16 * scale * (1 - sweepT * 0.6), blockH);
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = fillCol;
    lines.forEach((line, i) => {
      const lt = easeOutCubic((elapsed - 0.1 - i * 0.1) / 0.4);
      ctx.save();
      ctx.globalAlpha *= lt;
      ctx.fillText(line, cx - (1 - lt) * 30 * scale, startY + i * lineH);
      ctx.restore();
    });
    // Bottom crisp brand underline
    const uW = blockW * 0.45 * sweepT;
    drawRoundedRect(ctx, cx - uW / 2, cy + blockH / 2 + 4 * scale, Math.max(4, uW), 5 * scale, 3 * scale);
    ctx.fillStyle = theme.primary;
    ctx.fill();
  } else if (effect === "bouncing-title-block") {
    // Elastic spring-bouncing accent card behind bold text
    const bounce = easeOutBack(elapsed / 0.65);
    const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width), 220 * scale);
    const boxW = Math.min(maxWidth + 24 * scale, maxLineW + 64 * scale);
    const boxH = lines.length * lineH + 40 * scale;

    ctx.translate(cx, cy);
    const s = Math.max(0.05, bounce);
    ctx.scale(s, s);
    drawRoundedRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 22 * scale);
    ctx.fillStyle = theme.primary;
    ctx.fill();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#05140f";
    lines.forEach((line, i) => {
      ctx.fillText(line, 0, -((lines.length - 1) * lineH) / 2 + i * lineH);
    });
  } else if (effect === "cinematic-text-lines") {
    // Expanding horizontal cinematic hairlines above & below wide title
    const lineT = easeOutCubic(elapsed / 0.7);
    const lineW = Math.min(maxWidth, 640 * scale) * lineT;
    const blockH = lines.length * lineH + 34 * scale;

    ctx.fillStyle = theme.primary;
    ctx.fillRect(cx - lineW / 2, cy - blockH / 2, lineW, 3 * scale);
    ctx.fillRect(cx - lineW / 2, cy + blockH / 2, lineW, 3 * scale);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = fillCol;
    lines.forEach((line, i) => {
      const t = easeOutCubic((elapsed - 0.15 - i * 0.12) / 0.55);
      ctx.save();
      ctx.globalAlpha *= t;
      ctx.fillText(line, cx, startY + i * lineH + (1 - t) * 18 * scale);
      ctx.restore();
    });
  } else if (effect === "fast-bounce-stomp") {
    // Rhythmic stomp-scale punch
    const beat = (elapsed * 2.2) % 1;
    const stomp = elapsed < 0.35 ? 1.35 - 0.35 * easeOutCubic(elapsed / 0.35) : 1 + 0.04 * Math.sin(beat * Math.PI);
    ctx.translate(cx, cy);
    ctx.scale(stomp, stomp);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = fillCol;
    lines.forEach((line, i) => {
      ctx.fillText(line, 0, -((lines.length - 1) * lineH) / 2 + i * lineH);
    });
  } else if (effect === "word-by-word-pop") {
    // Staggered word-by-word pop with active word highlight
    const allWords = text.trim().split(/\s+/).filter(Boolean);
    const activeProg = (elapsed / Math.max(1.0, duration * 0.65)) * allWords.length;
    let wCursor = 0;

    lines.forEach((line, lineIdx) => {
      const lineWords = line.split(/\s+/);
      const totalLineW = ctx.measureText(line).width;
      let curX = cx - totalLineW / 2;
      const y = startY + lineIdx * lineH;
      const spaceW = ctx.measureText(" ").width;

      lineWords.forEach((word) => {
        const idx = wCursor++;
        const pop = easeOutBack((activeProg - idx) * 1.5);
        const isHot = Math.floor(activeProg) === idx || idx === allWords.length - 1;
        const ww = ctx.measureText(word).width;

        ctx.save();
        ctx.globalAlpha *= clamp01((activeProg - idx + 0.4) * 2.2);
        ctx.translate(curX + ww / 2, y);
        const s = 0.8 + 0.2 * clamp01(pop);
        ctx.scale(s, s);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = isHot ? theme.primary : fillCol;
        ctx.fillText(word, 0, 0);
        ctx.restore();
        curX += ww + spaceW;
      });
    });
  } else if (effect === "glitch-typewriter") {
    // Typewriter progressive characters + subtle cyan/rose glitch offset
    const totalChars = text.length;
    const shownCount = Math.min(totalChars, Math.max(1, Math.floor((elapsed / 1.1) * totalChars)));
    const partial = text.slice(0, shownCount) + (shownCount < totalChars ? "▌" : "");
    const pLines = wrapText(ctx, partial, maxWidth, 3);
    const pStartY = cy - ((pLines.length - 1) * lineH) / 2;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const jitter = elapsed < 0.6 || Math.sin(elapsed * 28) > 0.92 ? 3 * scale : 0;

    pLines.forEach((line, i) => {
      const y = pStartY + i * lineH;
      if (jitter > 0) {
        ctx.fillStyle = "rgba(56, 189, 248, 0.7)";
        ctx.fillText(line, cx - jitter, y);
        ctx.fillStyle = "rgba(244, 63, 94, 0.7)";
        ctx.fillText(line, cx + jitter, y);
      }
      ctx.fillStyle = fillCol;
      ctx.fillText(line, cx, y);
    });
  } else {
    // Default smooth fade-up
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = fillCol;
    lines.forEach((line, i) => {
      const lt = easeOutCubic((elapsed - 0.1 - i * 0.1) / 0.45);
      ctx.save();
      ctx.globalAlpha *= lt;
      ctx.fillText(line, cx, startY + i * lineH + (1 - lt) * 24 * scale);
      ctx.restore();
    });
  }

  ctx.restore();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length >= maxLines - 1) {
        break;
      }
    }
  }
  lines.push(current);
  return lines.slice(0, maxLines);
}

function drawBadge(
  ctx: CanvasRenderingContext2D,
  label: string,
  cx: number,
  y: number,
  theme: StudioTheme,
  scale: number,
  alpha: number
) {
  if (!label) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const fontSize = Math.round(16 * scale);
  ctx.font = `700 ${fontSize}px ${FONT_STACK}`;
  const textW = ctx.measureText(label.toUpperCase()).width;
  const padX = 20 * scale;
  const h = 36 * scale;
  const w = textW + padX * 2;
  const x = cx - w / 2;

  drawRoundedRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = theme.isLight ? "rgba(225, 29, 72, 0.1)" : "rgba(255, 255, 255, 0.08)";
  ctx.fill();
  ctx.strokeStyle = theme.primary;
  ctx.lineWidth = 1.5 * scale;
  ctx.stroke();

  ctx.fillStyle = theme.primary;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label.toUpperCase(), cx, y + h / 2 + 1);
  ctx.restore();
}

function drawAmbientBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: StudioTheme,
  globalTime: number
) {
  // Base gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, theme.bgStart);
  grad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid or dot matrix
  const step = Math.round(Math.min(w, h) / 14);
  if (theme.visualStyle === "clean-explainer" || theme.visualStyle === "warm-paper") {
    ctx.fillStyle = theme.gridColor;
    for (let x = step; x < w; x += step) {
      for (let y = step; y < h; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.strokeStyle = theme.gridColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y <= h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  }

  // Style-specific signature motion art
  if (theme.visualStyle === "cinematic-3d") {
    // Rotating 3D dotted orbital rings in background
    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(w, h) * 0.34;
    ctx.save();
    ctx.strokeStyle = "rgba(129, 140, 248, 0.16)";
    ctx.lineWidth = 1.5;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.ellipse(
        cx,
        cy,
        radius * (0.75 + r * 0.16),
        radius * (0.28 + r * 0.1),
        globalTime * 0.15 + r * 0.9,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    ctx.restore();
  } else if (theme.visualStyle === "victory-bd") {
    // Subtle pulsing crimson rising sun behind content
    const sunR = Math.min(w, h) * (0.22 + 0.015 * Math.sin(globalTime * 1.4));
    const sunG = ctx.createRadialGradient(w / 2, h * 0.42, 0, w / 2, h * 0.42, sunR * 1.6);
    sunG.addColorStop(0, "rgba(239, 68, 68, 0.28)");
    sunG.addColorStop(0.55, "rgba(239, 68, 68, 0.12)");
    sunG.addColorStop(1, "rgba(239, 68, 68, 0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, w, h);
  } else if (theme.visualStyle === "warm-paper") {
    // Editorial inset frame border
    ctx.save();
    ctx.strokeStyle = "rgba(120, 88, 52, 0.18)";
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 24, 24, w - 48, h - 48, 22);
    ctx.stroke();
    ctx.restore();
  }

  // Drifting ambient glows using theme palette
  const orb1X = w * (0.2 + 0.08 * Math.sin(globalTime * 0.6));
  const orb1Y = h * (0.22 + 0.07 * Math.cos(globalTime * 0.5));
  const r1 = Math.max(w, h) * 0.44;
  const g1 = ctx.createRadialGradient(orb1X, orb1Y, 0, orb1X, orb1Y, r1);
  g1.addColorStop(
    0,
    theme.visualStyle === "pro-emerald"
      ? "rgba(212,232,42,0.13)"
      : theme.isLight
        ? "rgba(37,99,235,0.08)"
        : "rgba(244,63,94,0.16)"
  );
  g1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);

  const orb2X = w * (0.8 + 0.08 * Math.cos(globalTime * 0.55));
  const orb2Y = h * (0.78 + 0.06 * Math.sin(globalTime * 0.7));
  const r2 = Math.max(w, h) * 0.46;
  const g2 = ctx.createRadialGradient(orb2X, orb2Y, 0, orb2X, orb2Y, r2);
  g2.addColorStop(
    0,
    theme.visualStyle === "pro-emerald"
      ? "rgba(16,185,129,0.15)"
      : theme.isLight
        ? "rgba(14,165,233,0.07)"
        : "rgba(56,189,248,0.15)"
  );
  g2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);
}

export interface RenderFrameParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  scene: StudioScene;
  sceneElapsed: number;
  globalTime: number;
  totalDuration: number;
  theme: StudioTheme;
  brandWatermark?: string;
  sceneImage?: HTMLImageElement | null;
  customAvatarImage?: HTMLImageElement | null;
  showCaptions?: boolean;
}

function drawAmbientVisualSparkles(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: StudioTheme,
  globalTime: number,
  scale: number
) {
  ctx.save();
  // Floating glowing bokeh particles
  for (let i = 0; i < 12; i++) {
    const px = ((Math.sin(i * 1.9 + globalTime * 0.28) + 1) / 2) * width;
    const py = ((Math.cos(i * 2.3 + globalTime * 0.22) + 1) / 2) * height;
    const r = (6 + (i % 4) * 5) * scale;
    const alpha = 0.08 + 0.09 * Math.sin(globalTime * 2.1 + i);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? theme.primary : theme.secondary;
    ctx.globalAlpha = alpha;
    ctx.fill();
  }

  // Subtle glowing spotlight behind center
  const spotGrad = ctx.createRadialGradient(
    width / 2,
    height * 0.36,
    10 * scale,
    width / 2,
    height * 0.36,
    Math.min(width, height) * 0.45
  );
  spotGrad.addColorStop(0, theme.primary);
  spotGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = theme.isLight ? 0.07 : 0.14;
  ctx.fillStyle = spotGrad;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawVisualCharacterBadge(params: {
  ctx: CanvasRenderingContext2D;
  character: VisualCharacterType;
  customAvatarImage?: HTMLImageElement | null;
  mood?: CharacterMood;
  isSpeaking?: boolean;
  emoji: string;
  x: number;
  y: number;
  radius: number;
  theme: StudioTheme;
  globalTime: number;
  enterT: number;
  scale: number;
}) {
  const {
    ctx,
    character,
    customAvatarImage,
    mood = "explaining",
    isSpeaking = false,
    emoji,
    x,
    y,
    radius,
    theme,
    globalTime,
    scale,
  } = params;
  // Smooth continuous idle bob (does not reset/jump abruptly between scenes!)
  const bob = Math.sin(globalTime * 2.8) * 5 * scale;
  const speakBounce = isSpeaking ? Math.abs(Math.sin(globalTime * 14)) * 2.5 * scale : 0;
  const cy = y + bob - speakBounce;
  const moodRingColor =
    mood === "warning"
      ? "#f59e0b"
      : mood === "celebrating"
        ? "#10b981"
        : mood === "curious"
          ? "#6366f1"
          : theme.primary;

  ctx.save();
  ctx.translate(x, cy);

  // Voice-synced outer pulsing aura ring
  const pulseR = radius * (isSpeaking ? 1.24 + 0.1 * Math.abs(Math.sin(globalTime * 12)) : 1.18 + 0.04 * Math.sin(globalTime * 3.5));
  ctx.beginPath();
  ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
  ctx.strokeStyle = moodRingColor;
  ctx.globalAlpha = isSpeaking ? 0.45 : 0.22;
  ctx.lineWidth = (isSpeaking ? 3.2 : 2.2) * scale;
  ctx.stroke();

  // Glass medallion backdrop
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  const grad = ctx.createLinearGradient(-radius, -radius, radius, radius);
  grad.addColorStop(0, theme.isLight ? "rgba(255,255,255,0.97)" : "rgba(18, 36, 48, 0.94)");
  grad.addColorStop(1, theme.isLight ? "rgba(226,232,240,0.97)" : "rgba(8, 16, 28, 0.97)");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 3 * scale;
  ctx.strokeStyle = moodRingColor;
  ctx.stroke();

  // Natural blinking eye factor (~every 3.2s)
  const blinkCycle = globalTime % 3.2;
  const eyeScaleY = blinkCycle > 3.05 ? 0.15 : 1;
  // Voice-synced mouth openness (0..1)
  const mouthOpen = isSpeaking ? 0.35 + 0.65 * Math.abs(Math.sin(globalTime * 15)) : 0;

  if (character === "bot") {
    // Antenna
    ctx.strokeStyle = moodRingColor;
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.45);
    ctx.lineTo(0, -radius * 0.72);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -radius * 0.76, (isSpeaking ? 7 : 5.5) * scale, 0, Math.PI * 2);
    ctx.fillStyle = moodRingColor;
    ctx.fill();

    // Robot Head
    const hw = radius * 1.08;
    const hh = radius * 0.82;
    drawRoundedRect(ctx, -hw / 2, -hh / 2 + 4 * scale, hw, hh, 16 * scale);
    ctx.fillStyle = "#e2e8f0";
    ctx.fill();
    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = 2.5 * scale;
    ctx.stroke();

    // Dark glowing visor
    drawRoundedRect(ctx, -hw * 0.38, -hh * 0.22 + 4 * scale, hw * 0.76, hh * 0.46, 10 * scale);
    ctx.fillStyle = "#0f172a";
    ctx.fill();

    // Glowing blinking eyes (color responds to mood)
    ctx.fillStyle = moodRingColor;
    ctx.save();
    ctx.translate(-hw * 0.16, 3 * scale);
    ctx.scale(1, eyeScaleY);
    ctx.beginPath();
    ctx.arc(0, 0, 6.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(hw * 0.16, 3 * scale);
    ctx.scale(1, eyeScaleY);
    ctx.beginPath();
    ctx.arc(0, 0, 6.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Voice-synced equalizer mouth on robot
    if (isSpeaking) {
      const bars = 5;
      const bw = 3.2 * scale;
      const bgap = 3 * scale;
      const startX = -((bars - 1) * (bw + bgap)) / 2;
      ctx.fillStyle = moodRingColor;
      for (let b = 0; b < bars; b++) {
        const bh = (3 + 7 * Math.abs(Math.sin(globalTime * 16 + b * 1.1))) * scale;
        drawRoundedRect(ctx, startX + b * (bw + bgap) - bw / 2, hh * 0.24 - bh / 2, bw, bh, 2 * scale);
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = moodRingColor;
      ctx.lineWidth = 2.5 * scale;
      ctx.beginPath();
      ctx.arc(0, hh * 0.24, 8 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  } else if (character === "creator") {
    // Headphone band
    ctx.strokeStyle = moodRingColor;
    ctx.lineWidth = 5 * scale;
    ctx.beginPath();
    ctx.arc(0, -2 * scale, radius * 0.56, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    // Shoulders
    ctx.fillStyle = theme.secondary;
    ctx.beginPath();
    ctx.arc(0, radius * 0.78, radius * 0.52, Math.PI, Math.PI * 2);
    ctx.fill();

    // Face
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(0, -2 * scale, radius * 0.42, 0, Math.PI * 2);
    ctx.fill();

    // Hair cap
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(0, -10 * scale, radius * 0.43, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();

    // Ear cups
    ctx.fillStyle = moodRingColor;
    drawRoundedRect(ctx, -radius * 0.56, -14 * scale, 11 * scale, 24 * scale, 5 * scale);
    ctx.fill();
    drawRoundedRect(ctx, radius * 0.56 - 11 * scale, -14 * scale, 11 * scale, 24 * scale, 5 * scale);
    ctx.fill();

    // Mood-aware eyebrows
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2.2 * scale;
    ctx.lineCap = "round";
    if (mood === "curious") {
      ctx.beginPath();
      ctx.moveTo(-15 * scale, -12 * scale);
      ctx.lineTo(-6 * scale, -14 * scale);
      ctx.moveTo(6 * scale, -10 * scale);
      ctx.lineTo(15 * scale, -11 * scale);
      ctx.stroke();
    } else if (mood === "warning") {
      ctx.beginPath();
      ctx.moveTo(-15 * scale, -12 * scale);
      ctx.lineTo(-6 * scale, -9 * scale);
      ctx.moveTo(6 * scale, -9 * scale);
      ctx.lineTo(15 * scale, -12 * scale);
      ctx.stroke();
    }

    // Eyes
    ctx.fillStyle = "#0f172a";
    ctx.save();
    ctx.translate(-10 * scale, -3 * scale);
    ctx.scale(1, eyeScaleY);
    ctx.beginPath();
    ctx.arc(0, 0, 3.8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(10 * scale, -3 * scale);
    ctx.scale(1, eyeScaleY);
    ctx.beginPath();
    ctx.arc(0, 0, 3.8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Voice-synced talking mouth + mood expression
    if (isSpeaking) {
      ctx.fillStyle = "#991b1b";
      ctx.beginPath();
      ctx.ellipse(0, 8 * scale, 7.5 * scale, (2.2 + mouthOpen * 4.5) * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (mood === "warning") {
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2.4 * scale;
      ctx.beginPath();
      ctx.moveTo(-7 * scale, 9 * scale);
      ctx.lineTo(7 * scale, 9 * scale);
      ctx.stroke();
    } else {
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2.6 * scale;
      ctx.beginPath();
      ctx.arc(0, 4 * scale, (mood === "celebrating" || mood === "excited" ? 10 : 8.5) * scale, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();
    }
  } else if (character === "rocket") {
    ctx.save();
    ctx.rotate(-0.35 + Math.sin(globalTime * 4) * 0.06);
    // Exhaust flame
    const flameLen = (20 + Math.sin(globalTime * 18) * 8) * scale;
    ctx.beginPath();
    ctx.moveTo(-10 * scale, 24 * scale);
    ctx.lineTo(0, 24 * scale + flameLen);
    ctx.lineTo(10 * scale, 24 * scale);
    ctx.closePath();
    ctx.fillStyle = "#f97316";
    ctx.fill();

    // Fins
    ctx.fillStyle = theme.primary;
    ctx.beginPath();
    ctx.moveTo(-16 * scale, 10 * scale);
    ctx.lineTo(-28 * scale, 28 * scale);
    ctx.lineTo(-10 * scale, 22 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16 * scale, 10 * scale);
    ctx.lineTo(28 * scale, 28 * scale);
    ctx.lineTo(10 * scale, 22 * scale);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(0, -34 * scale);
    ctx.quadraticCurveTo(22 * scale, -8 * scale, 15 * scale, 24 * scale);
    ctx.lineTo(-15 * scale, 24 * scale);
    ctx.quadraticCurveTo(-22 * scale, -8 * scale, 0, -34 * scale);
    ctx.fill();

    // Window
    ctx.beginPath();
    ctx.arc(0, -4 * scale, 9 * scale, 0, Math.PI * 2);
    ctx.fillStyle = "#38bdf8";
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.5 * scale;
    ctx.stroke();
    ctx.restore();
  } else if (character === "brain") {
    // Glowing Neural Idea Core
    const rayPulse = 1 + 0.1 * Math.sin(globalTime * 5);
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2.5 * scale;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + globalTime * 0.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 24 * scale, Math.sin(a) * 24 * scale);
      ctx.lineTo(Math.cos(a) * 35 * scale * rayPulse, Math.sin(a) * 35 * scale * rayPulse);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 22 * scale, 0, Math.PI * 2);
    ctx.fillStyle = theme.primary;
    ctx.fill();
    ctx.font = `${Math.round(28 * scale)}px ${FONT_STACK}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("💡", 0, 2 * scale);
  } else if (character === "trophy") {
    // Golden Champion Cup
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.moveTo(-22 * scale, -22 * scale);
    ctx.lineTo(22 * scale, -22 * scale);
    ctx.quadraticCurveTo(18 * scale, 8 * scale, 0, 12 * scale);
    ctx.quadraticCurveTo(-18 * scale, 8 * scale, -22 * scale, -22 * scale);
    ctx.fill();
    // Stem & Base
    ctx.fillRect(-5 * scale, 10 * scale, 10 * scale, 14 * scale);
    drawRoundedRect(ctx, -18 * scale, 22 * scale, 36 * scale, 8 * scale, 4 * scale);
    ctx.fill();
    // Star in center
    ctx.font = `${Math.round(20 * scale)}px ${FONT_STACK}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("⭐", 0, -6 * scale);
  } else if (character === "custom" && customAvatarImage && customAvatarImage.complete && customAvatarImage.naturalWidth > 0) {
    // Center-cropped circular Custom Photo Avatar (user's own picture/logo!)
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, radius - 3 * scale, 0, Math.PI * 2);
    ctx.clip();

    const imgW = customAvatarImage.naturalWidth;
    const imgH = customAvatarImage.naturalHeight;
    const minSide = Math.min(imgW, imgH);
    const sx = (imgW - minSide) / 2;
    const sy = (imgH - minSide) / 2;
    const d = (radius - 3 * scale) * 2;
    ctx.drawImage(customAvatarImage, sx, sy, minSide, minSide, -d / 2, -d / 2, d, d);

    // Subtle bottom dark gradient + live speaking equalizer bars when voice is active
    if (isSpeaking) {
      const barBg = ctx.createLinearGradient(0, radius * 0.2, 0, radius);
      barBg.addColorStop(0, "rgba(0,0,0,0)");
      barBg.addColorStop(1, "rgba(0,0,0,0.72)");
      ctx.fillStyle = barBg;
      ctx.fillRect(-radius, radius * 0.15, radius * 2, radius);

      const bars = 5;
      const bw = 3.4 * scale;
      const bgap = 3 * scale;
      const startX = -((bars - 1) * (bw + bgap)) / 2;
      ctx.fillStyle = moodRingColor;
      for (let b = 0; b < bars; b++) {
        const bh = (4 + 9 * Math.abs(Math.sin(globalTime * 16 + b * 1.15))) * scale;
        drawRoundedRect(ctx, startX + b * (bw + bgap) - bw / 2, radius * 0.62 - bh / 2, bw, bh, 2 * scale);
        ctx.fill();
      }
    }
    ctx.restore();
  } else {
    // Emoji-only centerpiece
    ctx.font = `${Math.round(radius * 1.05)}px ${FONT_STACK}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji || "✨", 0, 3 * scale);
  }

  // Floating glossy Emoji reaction badge on bottom-right of medallion
  if (character !== "none" && emoji) {
    const ex = radius * 0.78;
    const ey = radius * 0.56;
    ctx.beginPath();
    ctx.arc(ex, ey, 22 * scale, 0, Math.PI * 2);
    ctx.fillStyle = theme.isLight ? "#ffffff" : "#0b1e28";
    ctx.fill();
    ctx.lineWidth = 2.5 * scale;
    ctx.strokeStyle = theme.primary;
    ctx.stroke();

    ctx.font = `${Math.round(24 * scale)}px ${FONT_STACK}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji, ex, ey + 2 * scale);
  }

  ctx.restore();
}

export function renderMotionFrame({
  ctx,
  width,
  height,
  scene,
  sceneElapsed,
  globalTime,
  totalDuration,
  theme,
  brandWatermark,
  sceneImage,
  customAvatarImage,
  showCaptions = true,
}: RenderFrameParams) {
  const isPortrait = height > width;
  const scale = isPortrait ? width / 720 : Math.min(width / 1280, height / 720);
  const cx = width / 2;
  const cy = height / 2;

  // Enter / Exit transition envelope
  const enterT = easeOutCubic(sceneElapsed / 0.55);
  const remaining = Math.max(0, scene.duration - sceneElapsed);
  const exitT = remaining < 0.35 ? easeOutCubic(remaining / 0.35) : 1;
  const sceneAlpha = Math.min(enterT, exitT);

  if (scene.template === "green-screen") {
    // True Chroma-Key Green Screen (#00b140) for CapCut / Premiere / After Effects compositing
    ctx.fillStyle = "#00b140";
    ctx.fillRect(0, 0, width, height);
  } else {
    drawAmbientBackground(ctx, width, height, theme, globalTime);
    drawAmbientVisualSparkles(ctx, width, height, theme, globalTime, scale);
  }

  ctx.save();
  ctx.globalAlpha = sceneAlpha;

  const contentMaxW = width * (isPortrait ? 0.86 : 0.78);
  const shouldDrawMain = scene.showMainAnimation !== false || !sceneImage;
  const activeTextEffect: TextEffectType = scene.textEffect || "none";

  // Expressive Consistent Host Character + Voice-Synced Lip-Sync & Mood
  const inferredVisuals = inferVisualsFromText(scene.headline || "", 0);
  const activeCharacter: VisualCharacterType = scene.character || "none";
  const activeEmoji = scene.emoji || inferredVisuals.emoji;
  const isSpeakingNow = Boolean(
    scene.spokenWords?.some((w) => globalTime >= w.start - 0.04 && globalTime <= w.end + 0.06)
  );

  if (shouldDrawMain && scene.template !== "green-screen" && activeCharacter !== "none") {
    const medRadius = (isPortrait ? 42 : 40) * scale;
    const medX = width - (isPortrait ? 72 : 88) * scale;
    const medY = (isPortrait ? 96 : 86) * scale;
    ctx.save();
    ctx.globalAlpha = 1; // Keep consistent host rock-steady across scene cuts
    drawVisualCharacterBadge({
      ctx,
      character: activeCharacter,
      customAvatarImage,
      mood: scene.characterMood || "explaining",
      isSpeaking: isSpeakingNow,
      emoji: activeEmoji,
      x: medX,
      y: medY,
      radius: medRadius,
      theme,
      globalTime,
      enterT,
      scale,
    });
    ctx.restore();
  }

  if (shouldDrawMain) {
  switch (scene.template) {
    /* ==================== 19 PRO MOTION EFFECTS & TEMPLATES ==================== */
    case "orbit-effect": {
      // Studio Audio / Voice Waveform Visualizer with Glowing Mic Core (00:30-00:32 look)
      const waveCy = cy - (isPortrait ? 30 : 20) * scale;
      const topLabelY = waveCy - (isPortrait ? 175 : 145) * scale;

      ctx.save();
      ctx.font = `800 ${Math.round(28 * scale)}px ${FONT_STACK}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = theme.primary;
      ctx.fillText(scene.badge || "Audio & Guide", cx, topLabelY);

      // Soft radial glow behind mic
      const micGlow = ctx.createRadialGradient(cx, waveCy, 10 * scale, cx, waveCy, 190 * scale);
      micGlow.addColorStop(0, theme.primary);
      micGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = theme.isLight ? 0.16 : 0.25;
      ctx.fillStyle = micGlow;
      ctx.beginPath();
      ctx.arc(cx, waveCy, 190 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Left & Right animated dual-color waveform bars
      const barOffsets = [-4, -3, -2, -1, 1, 2, 3, 4];
      const baseHeights = [46, 86, 118, 66, 66, 118, 86, 46];
      barOffsets.forEach((slot, idx) => {
        const bx = cx + (slot < 0 ? slot * 28 - 64 : slot * 28 + 64) * scale;
        const pulse = 0.55 + 0.45 * Math.abs(Math.sin(globalTime * 5.2 + idx * 0.9));
        const bh = baseHeights[idx] * pulse * scale * easeOutBack((sceneElapsed - idx * 0.04) / 0.4);
        const bw = 12 * scale;
        drawRoundedRect(ctx, bx - bw / 2, waveCy - bh / 2, bw, Math.max(12 * scale, bh), 6 * scale);
        ctx.fillStyle = idx % 2 === 0 ? "#c2510a" : theme.primary;
        ctx.fill();
      });

      // Center Glowing Mic Circle
      const micR = 64 * scale * easeOutBack(sceneElapsed / 0.5);
      ctx.shadowColor = theme.isLight ? "rgba(37, 99, 235, 0.28)" : "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 28 * scale;
      ctx.beginPath();
      ctx.arc(cx, waveCy, Math.max(4, micR), 0, Math.PI * 2);
      ctx.fillStyle = theme.primary;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Crisp white vector microphone inside circle
      ctx.strokeStyle = "#ffffff";
      ctx.fillStyle = "#ffffff";
      ctx.lineWidth = 4 * scale;
      drawRoundedRect(ctx, cx - 12 * scale, waveCy - 24 * scale, 24 * scale, 34 * scale, 12 * scale);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, waveCy - 2 * scale, 22 * scale, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, waveCy + 20 * scale);
      ctx.lineTo(cx, waveCy + 30 * scale);
      ctx.stroke();
      ctx.restore();

      // Clean bold headline underneath
      drawAnimatedTextEffect({
        ctx,
        text: scene.headline,
        cx,
        cy: waveCy + (isPortrait ? 155 : 130) * scale,
        maxWidth: contentMaxW,
        fontSize: Math.round((isPortrait ? 46 : 52) * scale),
        theme,
        effect: activeTextEffect,
        elapsed: sceneElapsed,
        duration: scene.duration,
        scale,
      });
      break;
    }

    case "chat-takeover": {
      // Authentic Floating AI Chat Window (Claude / ChatGPT look — 00:21-00:23)
      const chatW = Math.min(contentMaxW, (isPortrait ? 600 : 760) * scale);
      const chatH = (isPortrait ? 520 : 410) * scale;
      const boxX = cx - chatW / 2;
      const boxY = cy - chatH / 2 - 20 * scale;
      const winPop = easeOutBack(sceneElapsed / 0.5);

      ctx.save();
      ctx.translate(cx, boxY + chatH / 2);
      ctx.scale(0.92 + 0.08 * clamp01(winPop), 0.92 + 0.08 * clamp01(winPop));
      ctx.translate(-cx, -(boxY + chatH / 2));

      // Elevated soft-shadow card
      ctx.shadowColor = theme.isLight ? "rgba(15, 23, 42, 0.14)" : "rgba(0, 0, 0, 0.5)";
      ctx.shadowBlur = 40 * scale;
      ctx.shadowOffsetY = 14 * scale;
      drawRoundedRect(ctx, boxX, boxY, chatW, chatH, 24 * scale);
      ctx.fillStyle = theme.isLight ? "#ffffff" : theme.surface;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = theme.isLight ? "rgba(15, 23, 42, 0.1)" : theme.surfaceBorder;
      ctx.lineWidth = 2 * scale;
      ctx.stroke();

      // App Header Bar
      const headerH = 66 * scale;
      ctx.beginPath();
      ctx.moveTo(boxX, boxY + headerH);
      ctx.lineTo(boxX + chatW, boxY + headerH);
      ctx.strokeStyle = theme.isLight ? "rgba(15, 23, 42, 0.08)" : "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1.5 * scale;
      ctx.stroke();

      // App icon pill + name (Claude / ChatGPT / AI)
      drawRoundedRect(ctx, boxX + 22 * scale, boxY + 15 * scale, 36 * scale, 36 * scale, 10 * scale);
      ctx.fillStyle = theme.isLight ? "#fff7ed" : "rgba(251, 146, 60, 0.18)";
      ctx.fill();
      ctx.font = `900 ${Math.round(20 * scale)}px ${FONT_STACK}`;
      ctx.fillStyle = "#ea580c";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✺", boxX + 40 * scale, boxY + 34 * scale);

      ctx.font = `800 ${Math.round(22 * scale)}px ${FONT_STACK}`;
      ctx.fillStyle = theme.textPrimary;
      ctx.textAlign = "left";
      ctx.fillText(scene.badge || "Claude", boxX + 70 * scale, boxY + 34 * scale);

      // 1. User Prompt Bubble (right-aligned, progressive typing with cursor)
      const promptText = scene.items?.[0] || scene.headline;
      const typeRatio = clamp01((sceneElapsed - 0.15) / 0.95);
      const visibleChars = Math.max(1, Math.ceil(promptText.length * typeRatio));
      const typedPrompt = promptText.slice(0, visibleChars) + (typeRatio < 1 ? " |" : "");

      ctx.font = `700 ${Math.round(22 * scale)}px ${FONT_STACK}`;
      const pW = Math.min(chatW * 0.72, Math.max(180 * scale, ctx.measureText(promptText).width + 48 * scale));
      const pH = 68 * scale;
      const pX = boxX + chatW - pW - 26 * scale;
      const pY = boxY + headerH + 30 * scale;

      drawRoundedRect(ctx, pX, pY, pW, pH, 16 * scale);
      ctx.fillStyle = theme.isLight ? "#f1f5f9" : "rgba(255,255,255,0.1)";
      ctx.fill();
      ctx.fillStyle = theme.textPrimary;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(typedPrompt, pX + 22 * scale, pY + pH / 2 + 1);

      // 2. AI Typing Dots -> AI Reply Bubble (left-aligned)
      const replyY = pY + pH + 34 * scale;
      if (sceneElapsed > 0.95) {
        // AI icon on left
        drawRoundedRect(ctx, boxX + 24 * scale, replyY + 4 * scale, 34 * scale, 34 * scale, 9 * scale);
        ctx.fillStyle = theme.isLight ? "#fff7ed" : "rgba(251, 146, 60, 0.18)";
        ctx.fill();
        ctx.font = `900 ${Math.round(18 * scale)}px ${FONT_STACK}`;
        ctx.fillStyle = "#ea580c";
        ctx.textAlign = "center";
        ctx.fillText("✺", boxX + 41 * scale, replyY + 22 * scale);

        if (sceneElapsed < 1.55) {
          // Animated bouncing 3 dots
          for (let d = 0; d < 3; d++) {
            const dotBob = Math.sin(globalTime * 10 + d * 1.1) * 4 * scale;
            ctx.beginPath();
            ctx.arc(boxX + (80 + d * 16) * scale, replyY + 21 * scale + dotBob, 5 * scale, 0, Math.PI * 2);
            ctx.fillStyle = theme.textMuted;
            ctx.fill();
          }
        } else {
          // Crisp AI Reply text
          const replyT = easeOutCubic((sceneElapsed - 1.55) / 0.4);
          const replyText = scene.items?.[1] || scene.subtitle || "বুঝেছি! সব রেডি করছি।";
          ctx.save();
          ctx.globalAlpha *= replyT;
          ctx.font = `800 ${Math.round(24 * scale)}px ${FONT_STACK}`;
          ctx.fillStyle = theme.textPrimary;
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          const rLines = wrapText(ctx, replyText, chatW - 110 * scale, 2);
          rLines.forEach((rl, ri) => {
            ctx.fillText(rl, boxX + 74 * scale, replyY + (22 + ri * 32) * scale);
          });
          ctx.restore();
        }
      }
      ctx.restore();
      break;
    }

    case "frame-escape": {
      const fw = Math.min(contentMaxW, (isPortrait ? 520 : 700) * scale);
      const fh = (isPortrait ? 440 : 340) * scale;
      const escT = easeOutBack((sceneElapsed - 0.15) / 0.7);

      // Tilted back glowing frame
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.06);
      drawRoundedRect(ctx, -fw / 2, -fh / 2, fw, fh, 28 * scale);
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 4 * scale;
      ctx.stroke();
      ctx.restore();

      // Escaping foreground card popping out of frame
      ctx.save();
      ctx.translate(cx + 18 * scale * clamp01(escT), cy - 22 * scale * clamp01(escT));
      ctx.scale(0.9 + 0.12 * clamp01(escT), 0.9 + 0.12 * clamp01(escT));
      drawRoundedRect(ctx, -fw / 2, -fh / 2, fw, fh, 28 * scale);
      ctx.fillStyle = theme.surface;
      ctx.fill();
      ctx.strokeStyle = theme.secondary;
      ctx.lineWidth = 2 * scale;
      ctx.stroke();
      ctx.restore();

      drawBadge(ctx, scene.badge || "FRAME ESCAPE", cx, cy - fh / 2 - 42 * scale, theme, scale, enterT);
      drawAnimatedTextEffect({
        ctx,
        text: scene.headline,
        cx: cx + 18 * scale * clamp01(escT),
        cy: cy - 22 * scale * clamp01(escT),
        maxWidth: fw - 64 * scale,
        fontSize: Math.round((isPortrait ? 42 : 48) * scale),
        theme,
        effect: activeTextEffect,
        elapsed: sceneElapsed,
        duration: scene.duration,
        scale,
      });
      break;
    }

    case "snap-zoom": {
      const snap = sceneElapsed < 0.35 ? 1.75 - 0.75 * easeOutCubic(sceneElapsed / 0.35) : 1 + 0.03 * Math.sin(sceneElapsed * 2);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(snap, snap);
      ctx.translate(-cx, -cy);
      drawBadge(ctx, scene.badge || "SNAP ZOOM", cx, cy - 150 * scale, theme, scale, enterT);
      drawAnimatedTextEffect({
        ctx,
        text: scene.headline,
        cx,
        cy,
        maxWidth: contentMaxW,
        fontSize: Math.round((isPortrait ? 52 : 64) * scale),
        theme,
        effect: activeTextEffect === "none" ? "fast-bounce-stomp" : activeTextEffect,
        elapsed: sceneElapsed,
        duration: scene.duration,
        scale,
      });
      ctx.restore();
      break;
    }

    case "checklist-pop": {
      // Elevated Soft-Shadow Card with Sequential Popping Inner Rows (00:07-00:10 & 00:38-00:41 look)
      const items = (
        scene.items && scene.items.length > 0
          ? scene.items
          : ["ক্যারেক্টার", "ভয়েস", "ক্যাপশন"]
      ).slice(0, 4);
      const cardW = Math.min(contentMaxW, (isPortrait ? 590 : 740) * scale);
      const rowH = 66 * scale;
      const cardH = (96 + items.length * (rowH + 14 * scale)) * scale;
      const cardX = cx - cardW / 2;
      const cardY = cy - cardH / 2 - 20 * scale;

      ctx.save();
      ctx.shadowColor = theme.isLight ? "rgba(15, 23, 42, 0.12)" : "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 36 * scale;
      ctx.shadowOffsetY = 12 * scale;
      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24 * scale);
      ctx.fillStyle = theme.isLight ? "#ffffff" : theme.surface;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = theme.isLight ? "rgba(15, 23, 42, 0.08)" : theme.surfaceBorder;
      ctx.lineWidth = 2 * scale;
      ctx.stroke();

      // Header icon + title inside card
      ctx.font = `800 ${Math.round(24 * scale)}px ${FONT_STACK}`;
      ctx.fillStyle = theme.textPrimary;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(`${scene.emoji || "📑"}  ${scene.headline}`, cardX + 28 * scale, cardY + 46 * scale);

      // Sequential popping rows
      items.forEach((it, i) => {
        const pt = easeOutBack((sceneElapsed - 0.18 - i * 0.45) / 0.45);
        const ry = cardY + 86 * scale + i * (rowH + 14 * scale) + (1 - clamp01(pt)) * 18 * scale;
        ctx.save();
        ctx.globalAlpha *= clamp01(pt);
        drawRoundedRect(ctx, cardX + 24 * scale, ry, cardW - 48 * scale, rowH, 14 * scale);
        ctx.fillStyle = theme.isLight ? "#f8fafc" : "rgba(255,255,255,0.05)";
        ctx.fill();
        ctx.strokeStyle = theme.isLight ? "rgba(15, 23, 42, 0.12)" : theme.surfaceBorder;
        ctx.lineWidth = 1.5 * scale;
        ctx.stroke();

        ctx.font = `700 ${Math.round(23 * scale)}px ${FONT_STACK}`;
        ctx.fillStyle = theme.textPrimary;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(it.slice(0, 42), cardX + 44 * scale, ry + rowH / 2 + 1);
        ctx.restore();
      });
      ctx.restore();
      break;
    }

    case "headline-stack": {
      // Two Crisp Outlined Stacked Rounded Cards (00:34-00:36 Remotion / Template look)
      const words = scene.headline.trim().split(/\s+/).filter(Boolean);
      const topWord = scene.leftTitle || words.slice(0, Math.ceil(words.length / 2)).join(" ") || scene.headline;
      const bottomWord =
        scene.rightTitle ||
        words.slice(Math.ceil(words.length / 2)).join(" ") ||
        scene.subtitle ||
        "Template";
      const cardW = Math.min(contentMaxW, (isPortrait ? 580 : 680) * scale);
      const cardH = (isPortrait ? 142 : 126) * scale;
      const gap = 26 * scale;
      const topY = cy - cardH - gap / 2 - 10 * scale;
      const botY = cy + gap / 2 - 10 * scale;

      const pair = [
        { label: topWord, y: topY, border: theme.primary, text: theme.textPrimary, delay: 0.05 },
        { label: bottomWord, y: botY, border: "#c2510a", text: "#c2510a", delay: 0.45 },
      ];

      pair.forEach((p) => {
        const t = easeOutBack((sceneElapsed - p.delay) / 0.5);
        ctx.save();
        ctx.globalAlpha *= clamp01(t);
        ctx.translate(cx, p.y + cardH / 2);
        const s = 0.88 + 0.12 * clamp01(t);
        ctx.scale(s, s);
        ctx.shadowColor = theme.isLight ? "rgba(15, 23, 42, 0.1)" : "rgba(0,0,0,0.4)";
        ctx.shadowBlur = 28 * scale;
        ctx.shadowOffsetY = 10 * scale;
        drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 24 * scale);
        ctx.fillStyle = theme.isLight ? "#ffffff" : theme.surface;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        ctx.strokeStyle = p.border;
        ctx.lineWidth = 3.5 * scale;
        ctx.stroke();

        ctx.font = `900 ${Math.round((isPortrait ? 50 : 54) * scale)}px ${FONT_STACK}`;
        ctx.fillStyle = p.text;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.label.slice(0, 24), 0, 2);
        ctx.restore();
      });
      break;
    }

    case "zoom-portal": {
      // Expanding glowing concentric portal rings
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const p = ((globalTime * 0.55 + i / 6) % 1);
        const r = p * Math.max(width, height) * 0.65;
        ctx.globalAlpha = (1 - p) * 0.45;
        ctx.strokeStyle = i % 2 === 0 ? theme.primary : theme.secondary;
        ctx.lineWidth = (2 + p * 6) * scale;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      const zoomIn = 0.75 + 0.25 * easeOutBack(sceneElapsed / 0.65);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(zoomIn, zoomIn);
      ctx.translate(-cx, -cy);
      drawBadge(ctx, scene.badge || "ZOOM PORTAL", cx, cy - 145 * scale, theme, scale, enterT);
      drawAnimatedTextEffect({
        ctx,
        text: scene.headline,
        cx,
        cy,
        maxWidth: contentMaxW,
        fontSize: Math.round((isPortrait ? 48 : 56) * scale),
        theme,
        effect: activeTextEffect,
        elapsed: sceneElapsed,
        duration: scene.duration,
        scale,
      });
      ctx.restore();
      break;
    }

    case "growth-curve": {
      const topY = (isPortrait ? 155 : 80) * scale;
      drawBadge(ctx, scene.badge || "GROWTH CURVE", cx, topY, theme, scale, enterT);
      drawAnimatedTextEffect({
        ctx,
        text: scene.headline,
        cx,
        cy: topY + 86 * scale,
        maxWidth: contentMaxW,
        fontSize: Math.round((isPortrait ? 38 : 44) * scale),
        theme,
        effect: activeTextEffect,
        elapsed: sceneElapsed,
        duration: scene.duration,
        scale,
      });

      const gw = Math.min(contentMaxW, (isPortrait ? 600 : 820) * scale);
      const gh = (isPortrait ? 340 : 260) * scale;
      const gx = cx - gw / 2;
      const gy = cy + (isPortrait ? 240 : 210) * scale;
      const drawT = easeOutCubic((sceneElapsed - 0.2) / 1.3);

      // Axes
      ctx.strokeStyle = theme.surfaceBorder;
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.moveTo(gx, gy - gh);
      ctx.lineTo(gx, gy);
      ctx.lineTo(gx + gw, gy);
      ctx.stroke();

      // Animated Exponential Curve
      ctx.save();
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 6 * scale;
      ctx.lineCap = "round";
      ctx.beginPath();
      const steps = 40;
      let tipX = gx;
      let tipY = gy;
      for (let i = 0; i <= steps; i++) {
        const u = (i / steps) * drawT;
        const px = gx + u * gw;
        const py = gy - Math.pow(u, 2.2) * gh;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
        tipX = px;
        tipY = py;
      }
      ctx.stroke();

      // Glowing Tip Dot + Metric Badge
      ctx.beginPath();
      ctx.arc(tipX, tipY, 12 * scale, 0, Math.PI * 2);
      ctx.fillStyle = theme.primary;
      ctx.fill();

      ctx.font = `900 ${Math.round(36 * scale)}px ${FONT_STACK}`;
      ctx.fillStyle = theme.primary;
      ctx.textAlign = "right";
      ctx.fillText(scene.statValue || "+10x", tipX - 18 * scale, tipY - 22 * scale);
      ctx.restore();
      break;
    }

    case "studio-reveal": {
      // Glossy 3D Shining Pill Button with Diagonal Light-Sheen Sweep (00:24 SKILL.md look!)
      const btnW = Math.min(contentMaxW, (isPortrait ? 560 : 640) * scale);
      const btnH = (isPortrait ? 156 : 144) * scale;
      const bx = cx - btnW / 2;
      const by = cy - btnH / 2 - 20 * scale;
      const pop = easeOutBack(sceneElapsed / 0.55);

      ctx.save();
      ctx.translate(cx, by + btnH / 2);
      ctx.scale(0.86 + 0.14 * clamp01(pop), 0.86 + 0.14 * clamp01(pop));
      ctx.translate(-cx, -(by + btnH / 2));

      // Elevated soft blue/accent shadow
      ctx.shadowColor = theme.isLight ? "rgba(37, 99, 235, 0.35)" : "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 36 * scale;
      ctx.shadowOffsetY = 16 * scale;
      drawRoundedRect(ctx, bx, by, btnW, btnH, 26 * scale);
      ctx.fillStyle = theme.primary;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // Sweeping diagonal glossy light sheen across button
      ctx.save();
      drawRoundedRect(ctx, bx, by, btnW, btnH, 26 * scale);
      ctx.clip();
      const sheenX = bx + (((globalTime * 0.65) % 1.8) - 0.3) * btnW;
      const sheenGrad = ctx.createLinearGradient(sheenX, by, sheenX + 140 * scale, by + btnH);
      sheenGrad.addColorStop(0, "rgba(255,255,255,0)");
      sheenGrad.addColorStop(0.5, "rgba(255,255,255,0.28)");
      sheenGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(bx, by, btnW, btnH);
      ctx.restore();

      // Crisp bold white label inside button
      ctx.font = `900 ${Math.round((isPortrait ? 44 : 48) * scale)}px ${FONT_STACK}`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(scene.headline.slice(0, 24), cx, by + btnH / 2 + 2);

      if (scene.subtitle) {
        ctx.font = `700 ${Math.round(24 * scale)}px ${FONT_STACK}`;
        ctx.fillStyle = theme.textMuted;
        ctx.fillText(scene.subtitle.slice(0, 40), cx, by + btnH + 46 * scale);
      }
      ctx.restore();
      break;
    }

    case "b-roll-overlay": {
      const frameW = width * (isPortrait ? 0.84 : 0.72);
      const frameH = height * (isPortrait ? 0.44 : 0.52);
      const fx = cx - frameW / 2;
      const fy = cy - frameH / 2 - 45 * scale;

      drawRoundedRect(ctx, fx, fy, frameW, frameH, 24 * scale);
      ctx.fillStyle = theme.surface;
      ctx.fill();
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 3 * scale;
      ctx.stroke();

      if (!sceneImage) {
        ctx.font = `700 ${Math.round(22 * scale)}px ${FONT_STACK}`;
        ctx.fillStyle = theme.textMuted;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("B-ROLL / ছবি আপলোড করুন (ডান প্যানেল থেকে)", cx, fy + frameH / 2);
      }

      // Kinetic lower-third bar
      const ltW = frameW;
      const ltH = 104 * scale;
      const ltY = fy + frameH + 22 * scale;
      drawRoundedRect(ctx, fx, ltY, ltW, ltH, 18 * scale);
      ctx.fillStyle = theme.surface;
      ctx.fill();
      ctx.fillStyle = theme.primary;
      ctx.fillRect(fx, ltY + 14 * scale, 8 * scale, ltH - 28 * scale);

      drawAnimatedTextEffect({
        ctx,
        text: scene.headline,
        cx,
        cy: ltY + ltH / 2,
        maxWidth: ltW - 48 * scale,
        fontSize: Math.round((isPortrait ? 28 : 34) * scale),
        theme,
        effect: activeTextEffect,
        elapsed: sceneElapsed,
        duration: scene.duration,
        scale,
      });
      break;
    }

    case "paper-cutout": {
      // Verified Creator Profile Pill with Avatar + Green Online Dot + Blue Checkmark (01:04 look!)
      const pillW = Math.min(contentMaxW, (isPortrait ? 600 : 720) * scale);
      const pillH = (isPortrait ? 148 : 138) * scale;
      const px = cx - pillW / 2;
      const py = cy - pillH / 2 - 20 * scale;
      const pop = easeOutBack(sceneElapsed / 0.55);

      ctx.save();
      ctx.translate(cx, py + pillH / 2);
      ctx.scale(0.88 + 0.12 * clamp01(pop), 0.88 + 0.12 * clamp01(pop));
      ctx.translate(-cx, -(py + pillH / 2));

      // Soft ambient glow + floating white/glass pill
      ctx.shadowColor = theme.isLight ? "rgba(37, 99, 235, 0.16)" : "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 42 * scale;
      ctx.shadowOffsetY = 14 * scale;
      drawRoundedRect(ctx, px, py, pillW, pillH, pillH / 2);
      ctx.fillStyle = theme.isLight ? "#ffffff" : theme.surface;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = theme.isLight ? "rgba(15, 23, 42, 0.12)" : theme.surfaceBorder;
      ctx.lineWidth = 2 * scale;
      ctx.stroke();

      // Circular Avatar on left with animated blue ring
      const avR = 46 * scale;
      const avX = px + 26 * scale + avR;
      const avY = py + pillH / 2;
      ctx.beginPath();
      ctx.arc(avX, avY, avR + 6 * scale, -Math.PI * 0.6, Math.PI * 0.8);
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 4 * scale;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(avX, avY, avR, 0, Math.PI * 2);
      ctx.fillStyle = "#b45309";
      ctx.fill();

      // Stylized white silhouette inside avatar
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(avX, avY - 12 * scale, 15 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(avX, avY + 34 * scale, 26 * scale, Math.PI, Math.PI * 2);
      ctx.fill();

      // Green live online dot
      ctx.beginPath();
      ctx.arc(avX + avR * 0.72, avY + avR * 0.72, 10 * scale, 0, Math.PI * 2);
      ctx.fillStyle = "#10b981";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3 * scale;
      ctx.stroke();

      // Bold Creator Name
      ctx.font = `900 ${Math.round((isPortrait ? 32 : 36) * scale)}px ${FONT_STACK}`;
      ctx.fillStyle = theme.textPrimary;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(scene.headline.slice(0, 24), avX + avR + 28 * scale, avY + 2);

      // Blue Verified Checkmark Badge on right
      const vx = px + pillW - 50 * scale;
      ctx.beginPath();
      ctx.arc(vx, avY, 20 * scale, 0, Math.PI * 2);
      ctx.fillStyle = "#2563eb";
      ctx.fill();
      ctx.font = `900 ${Math.round(20 * scale)}px ${FONT_STACK}`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText("✓", vx, avY + 1);

      ctx.restore();
      break;
    }

    case "dolly-zoom": {
      // Vertigo opposing background vs foreground zoom
      const dollyP = clamp01(sceneElapsed / Math.max(1.5, scene.duration));
      const bgScale = 1 + dollyP * 0.25;
      const fgScale = 1.15 - dollyP * 0.18;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(bgScale, bgScale);
      ctx.strokeStyle = theme.primary;
      ctx.globalAlpha *= 0.22;
      ctx.lineWidth = 2 * scale;
      for (let i = 1; i <= 4; i++) {
        drawRoundedRect(ctx, -i * 130 * scale, -i * 95 * scale, i * 260 * scale, i * 190 * scale, 20 * scale);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(fgScale, fgScale);
      ctx.translate(-cx, -cy);
      drawBadge(ctx, scene.badge || "DOLLY ZOOM", cx, cy - 145 * scale, theme, scale, enterT);
      drawAnimatedTextEffect({
        ctx,
        text: scene.headline,
        cx,
        cy,
        maxWidth: contentMaxW,
        fontSize: Math.round((isPortrait ? 48 : 58) * scale),
        theme,
        effect: activeTextEffect,
        elapsed: sceneElapsed,
        duration: scene.duration,
        scale,
      });
      ctx.restore();
      break;
    }

    case "magazine-cover": {
      const mw = Math.min(contentMaxW, (isPortrait ? 600 : 540) * scale);
      const mh = Math.min(height * 0.78, (isPortrait ? 860 : 590) * scale);
      const mx = cx - mw / 2;
      const my = cy - mh / 2 - 20 * scale;

      drawRoundedRect(ctx, mx, my, mw, mh, 18 * scale);
      ctx.fillStyle = theme.surface;
      ctx.fill();
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 4 * scale;
      ctx.stroke();

      // Bold Masthead
      ctx.font = `900 ${Math.round(52 * scale)}px Georgia, serif`;
      ctx.fillStyle = theme.primary;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("CHEF MIZAN", cx, my + 24 * scale);

      ctx.fillStyle = theme.surfaceBorder;
      ctx.fillRect(mx + 28 * scale, my + 92 * scale, mw - 56 * scale, 2 * scale);

      ctx.font = `700 ${Math.round(14 * scale)}px ${FONT_STACK}`;
      ctx.fillStyle = theme.textMuted;
      ctx.fillText("SPECIAL EDITION • 2026 • EXCLUSIVE", cx, my + 104 * scale);

      drawAnimatedTextEffect({
        ctx,
        text: scene.headline,
        cx,
        cy: my + mh * 0.56,
        maxWidth: mw - 64 * scale,
        fontSize: Math.round((isPortrait ? 42 : 40) * scale),
        theme,
        effect: activeTextEffect,
        elapsed: sceneElapsed,
        duration: scene.duration,
        scale,
      });
      break;
    }

    case "liquid-glass": {
      // 3 Floating 3D Isometric Colored Cubes above Bold Headline (00:55-00:58 look!)
      const drawIsoCube = (
        x: number,
        y: number,
        r: number,
        topCol: string,
        leftCol: string,
        rightCol: string,
        delay: number
      ) => {
        const t = easeOutBack((sceneElapsed - delay) / 0.5);
        const bob = Math.sin(globalTime * 2.8 + delay * 5) * 6 * scale;
        ctx.save();
        ctx.globalAlpha *= clamp01(t);
        ctx.translate(x, y + bob);
        const s = 0.7 + 0.3 * clamp01(t);
        ctx.scale(s, s);
        const dx = r * 0.866;
        const dy = r * 0.5;

        // Top face
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(dx, -dy);
        ctx.lineTo(0, 0);
        ctx.lineTo(-dx, -dy);
        ctx.closePath();
        ctx.fillStyle = topCol;
        ctx.fill();

        // Left face
        ctx.beginPath();
        ctx.moveTo(-dx, -dy);
        ctx.lineTo(0, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-dx, dy);
        ctx.closePath();
        ctx.fillStyle = leftCol;
        ctx.fill();

        // Right face
        ctx.beginPath();
        ctx.moveTo(dx, -dy);
        ctx.lineTo(0, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(dx, dy);
        ctx.closePath();
        ctx.fillStyle = rightCol;
        ctx.fill();
        ctx.restore();
      };

      const cubeR = (isPortrait ? 68 : 58) * scale;
      const baseCy = cy - (isPortrait ? 110 : 75) * scale;
      // Top amber cube, bottom-left blue cube, bottom-right emerald cube
      drawIsoCube(cx, baseCy - cubeR * 0.95, cubeR, "#d97706", "#b45309", "#92400e", 0.05);
      drawIsoCube(cx - cubeR * 1.15, baseCy + cubeR * 0.35, cubeR, "#60a5fa", "#2563eb", "#1d4ed8", 0.22);
      drawIsoCube(cx + cubeR * 1.15, baseCy + cubeR * 0.35, cubeR, "#10b981", "#059669", "#047857", 0.38);

      drawAnimatedTextEffect({
        ctx,
        text: scene.headline,
        cx,
        cy: baseCy + cubeR * 2.15,
        maxWidth: contentMaxW,
        fontSize: Math.round((isPortrait ? 52 : 58) * scale),
        theme,
        effect: activeTextEffect,
        elapsed: sceneElapsed,
        duration: scene.duration,
        scale,
      });
      break;
    }

    case "zoom-through-cut": {
      const zt =
        sceneElapsed < 0.32
          ? 0.45 + 0.55 * easeOutCubic(sceneElapsed / 0.32)
          : remaining < 0.3
            ? 1 + (1 - remaining / 0.3) * 1.4
            : 1;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(zt, zt);
      ctx.translate(-cx, -cy);
      drawBadge(ctx, scene.badge || "ZOOM CUT", cx, cy - 140 * scale, theme, scale, enterT);
      drawAnimatedTextEffect({
        ctx,
        text: scene.headline,
        cx,
        cy,
        maxWidth: contentMaxW,
        fontSize: Math.round((isPortrait ? 48 : 58) * scale),
        theme,
        effect: activeTextEffect,
        elapsed: sceneElapsed,
        duration: scene.duration,
        scale,
      });
      ctx.restore();
      break;
    }

    case "green-screen": {
      // Crisp lower/center overlay on pure chroma-key green background
      drawBadge(ctx, scene.badge || "CHROMA KEY", cx, cy - 140 * scale, theme, scale, enterT);
      drawAnimatedTextEffect({
        ctx,
        text: scene.headline,
        cx,
        cy,
        maxWidth: contentMaxW,
        fontSize: Math.round((isPortrait ? 48 : 58) * scale),
        theme,
        effect: activeTextEffect === "none" ? "bouncing-title-block" : activeTextEffect,
        elapsed: sceneElapsed,
        duration: scene.duration,
        scale,
        overrideColor: "#ffffff",
      });
      break;
    }

    case "frame-break": {
      const split = easeOutBack((sceneElapsed - 0.15) / 0.65) * 34 * scale;
      const bw = Math.min(contentMaxW, (isPortrait ? 560 : 760) * scale);
      const bh = (isPortrait ? 380 : 310) * scale;
      const corner = 54 * scale;

      ctx.save();
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 6 * scale;
      ctx.lineCap = "round";

      // 4 bursting corner brackets
      const drawBracket = (x: number, y: number, dx: number, dy: number) => {
        ctx.beginPath();
        ctx.moveTo(x + dx * corner, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * corner);
        ctx.stroke();
      };
      drawBracket(cx - bw / 2 - split, cy - bh / 2 - split, 1, 1);
      drawBracket(cx + bw / 2 + split, cy - bh / 2 - split, -1, 1);
      drawBracket(cx - bw / 2 - split, cy + bh / 2 + split, 1, -1);
      drawBracket(cx + bw / 2 + split, cy + bh / 2 + split, -1, -1);
      ctx.restore();

      drawBadge(ctx, scene.badge || "FRAME BREAK", cx, cy - bh / 2 + 20 * scale, theme, scale, enterT);
      drawAnimatedTextEffect({
        ctx,
        text: scene.headline,
        cx,
        cy: cy + 12 * scale,
        maxWidth: bw - 48 * scale,
        fontSize: Math.round((isPortrait ? 44 : 52) * scale),
        theme,
        effect: activeTextEffect,
        elapsed: sceneElapsed,
        duration: scene.duration,
        scale,
      });
      break;
    }

    case "digital-zoom": {
      const stepScale = sceneElapsed > 1.6 ? 1.24 : sceneElapsed > 0.8 ? 1.12 : 1.0;
      const smoothScale = 1 + (stepScale - 1) * easeOutCubic((sceneElapsed % 0.8) / 0.25);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(smoothScale, smoothScale);
      ctx.translate(-cx, -cy);
      drawAnimatedTextEffect({
        ctx,
        text: scene.headline,
        cx,
        cy,
        maxWidth: contentMaxW,
        fontSize: Math.round((isPortrait ? 46 : 56) * scale),
        theme,
        effect: activeTextEffect,
        elapsed: sceneElapsed,
        duration: scene.duration,
        scale,
      });
      ctx.restore();

      // Viewfinder HUD overlay
      ctx.save();
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 2.5 * scale;
      ctx.strokeRect(42 * scale, 42 * scale, width - 84 * scale, height - 84 * scale);
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(72 * scale, 72 * scale, 7 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `700 ${Math.round(16 * scale)}px monospace`;
      ctx.fillStyle = theme.textPrimary;
      ctx.textAlign = "left";
      ctx.fillText(`REC • ZOOM ${stepScale.toFixed(2)}x`, 88 * scale, 77 * scale);
      ctx.restore();
      break;
    }

    case "phone-mockup": {
      // Realistic Social / Instagram DM Smartphone Frame (01:06-01:09 look)
      const pw = (isPortrait ? 390 : 300) * scale;
      const ph = (isPortrait ? 620 : 470) * scale;
      const px = cx - pw / 2;
      const py = cy - ph / 2 - 40 * scale;
      const pop = easeOutBack(sceneElapsed / 0.55);

      ctx.save();
      ctx.translate(cx, py + ph / 2);
      ctx.scale(0.9 + 0.1 * clamp01(pop), 0.9 + 0.1 * clamp01(pop));
      ctx.translate(-cx, -(py + ph / 2));

      // Elevated shadow + dark outer bezel
      ctx.shadowColor = theme.isLight ? "rgba(15, 23, 42, 0.22)" : "rgba(0,0,0,0.55)";
      ctx.shadowBlur = 42 * scale;
      ctx.shadowOffsetY = 18 * scale;
      drawRoundedRect(ctx, px, py, pw, ph, 38 * scale);
      ctx.fillStyle = "#0f172a";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // White/Clean inner screen
      const pad = 11 * scale;
      drawRoundedRect(ctx, px + pad, py + pad, pw - pad * 2, ph - pad * 2, 28 * scale);
      ctx.fillStyle = theme.isLight ? "#ffffff" : theme.surface;
      ctx.fill();

      // Vibrant pink/accent top social header bar
      ctx.save();
      drawRoundedRect(ctx, px + pad, py + pad, pw - pad * 2, ph - pad * 2, 28 * scale);
      ctx.clip();
      const headH = 74 * scale;
      ctx.fillStyle = "#ec4899";
      ctx.fillRect(px + pad, py + pad, pw - pad * 2, headH);
      ctx.fillStyle = "#ffffff";
      ctx.font = `800 ${Math.round(22 * scale)}px ${FONT_STACK}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(`📷  ${scene.ctaText || scene.headline}`, px + pad + 20 * scale, py + pad + headH / 2 + 2);

      // Popping DM message pill at bottom right
      const dmT = easeOutBack((sceneElapsed - 0.45) / 0.45);
      if (dmT > 0.05) {
        const msg = scene.subtitle || "আমাকে DM করো";
        ctx.font = `800 ${Math.round(21 * scale)}px ${FONT_STACK}`;
        const mw = Math.min(pw * 0.72, ctx.measureText(msg).width + 44 * scale);
        const mh = 52 * scale;
        const mx = px + pw - pad - mw - 18 * scale;
        const my = py + ph - pad - mh - 24 * scale + (1 - clamp01(dmT)) * 20 * scale;
        ctx.globalAlpha *= clamp01(dmT);
        drawRoundedRect(ctx, mx, my, mw, mh, 18 * scale);
        ctx.fillStyle = "#a14e0b";
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.fillText(msg, mx + mw / 2, my + mh / 2 + 1);
      }
      ctx.restore();
      ctx.restore();
      break;
    }

    /* ==================== CORE 10 SAAS TEMPLATES ==================== */
    case "hero-title": {
      // Horizontal Accent Block Wipe Reveal (00:00-00:03 MotionZ signature look!)
      const wipeIn = clamp01(sceneElapsed / 0.45);
      const wipeOut = clamp01((sceneElapsed - 0.45) / 0.42);
      const fontSize = Math.round((isPortrait ? 58 : 66) * scale);
      ctx.font = `900 ${fontSize}px ${FONT_STACK}`;
      const lines = wrapText(ctx, scene.headline, contentMaxW, 3);
      const lineH = fontSize * 1.24;
      const startY = cy - 40 * scale - ((lines.length - 1) * lineH) / 2;

      lines.forEach((line, i) => {
        const ly = startY + i * lineH;
        const tw = Math.min(contentMaxW, ctx.measureText(line).width + 36 * scale);
        const bh = fontSize * 1.15;

        // Reveal text once block passes halfway
        if (sceneElapsed >= 0.42) {
          ctx.save();
          ctx.fillStyle = theme.textPrimary;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(line, cx, ly);
          ctx.restore();
        }

        // Sweeping accent block covering and then retracting to reveal crisp text
        if (wipeOut < 1) {
          const leftX = cx - tw / 2 + tw * easeOutCubic(wipeOut);
          const curW = Math.max(0, tw * easeOutCubic(wipeIn) - tw * easeOutCubic(wipeOut));
          if (curW > 2) {
            ctx.fillStyle = theme.primary;
            ctx.fillRect(leftX, ly - bh / 2, curW, bh);
          }
        }
      });

      if (scene.subtitle) {
        const subT = easeOutCubic((sceneElapsed - 0.55) / 0.5);
        const subSize = Math.round((isPortrait ? 28 : 30) * scale);
        ctx.save();
        ctx.globalAlpha *= subT;
        ctx.font = `700 ${subSize}px ${FONT_STACK}`;
        ctx.fillStyle = theme.textMuted;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          scene.subtitle.slice(0, 44),
          cx,
          startY + lines.length * lineH + 36 * scale + (1 - subT) * 16 * scale
        );
        ctx.restore();
      }
      break;
    }

    case "kinetic-text": {
      // Framed Clean Card with Animated Dual-Color Hand-Drawn Underline Sweep (00:51-00:53 look!)
      const cardW = Math.min(contentMaxW, (isPortrait ? 600 : 760) * scale);
      const cardH = (isPortrait ? 310 : 280) * scale;
      const cardX = cx - cardW / 2;
      const cardY = cy - cardH / 2 - 20 * scale;
      const pop = easeOutBack(sceneElapsed / 0.5);

      ctx.save();
      ctx.translate(cx, cardY + cardH / 2);
      ctx.scale(0.92 + 0.08 * clamp01(pop), 0.92 + 0.08 * clamp01(pop));
      ctx.translate(-cx, -(cardY + cardH / 2));

      ctx.shadowColor = theme.isLight ? "rgba(15, 23, 42, 0.1)" : "rgba(0,0,0,0.4)";
      ctx.shadowBlur = 32 * scale;
      ctx.shadowOffsetY = 12 * scale;
      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 26 * scale);
      ctx.fillStyle = theme.isLight ? "#ffffff" : theme.surface;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 3 * scale;
      ctx.stroke();

      const fontSize = Math.round((isPortrait ? 44 : 52) * scale);
      ctx.font = `900 ${fontSize}px ${FONT_STACK}`;
      ctx.fillStyle = theme.primary;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const lines = wrapText(ctx, scene.headline, cardW - 60 * scale, 2);
      const lineH = fontSize * 1.24;
      const textCy = cardY + cardH / 2 - 12 * scale;
      lines.forEach((l, i) => {
        ctx.fillText(l, cx, textCy - ((lines.length - 1) * lineH) / 2 + i * lineH);
      });

      // Animated dual-color hand-drawn underline sweep
      const uT = easeOutCubic((sceneElapsed - 0.3) / 0.65);
      const maxUW = Math.min(cardW * 0.72, Math.max(...lines.map((l) => ctx.measureText(l).width), 200 * scale));
      const uW = maxUW * uT;
      const uY = textCy + (lines.length * lineH) / 2 + 12 * scale;
      if (uW > 4) {
        ctx.lineCap = "round";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 5 * scale;
        ctx.beginPath();
        ctx.moveTo(cx - maxUW / 2, uY);
        ctx.lineTo(cx - maxUW / 2 + uW, uY - 2 * scale);
        ctx.stroke();

        ctx.strokeStyle = "#c2510a";
        ctx.lineWidth = 4 * scale;
        ctx.beginPath();
        ctx.moveTo(cx - maxUW / 2 + 6 * scale, uY + 8 * scale);
        ctx.lineTo(cx - maxUW / 2 + uW, uY + 6 * scale);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case "stat-counter": {
      const badgeY = cy - (isPortrait ? 235 : 175) * scale;
      drawBadge(ctx, scene.badge || "METRIC SPOTLIGHT", cx, badgeY, theme, scale, enterT);

      // Parse numeric part for live counting animation
      const rawVal = (scene.statValue || "100%").trim();
      const numMatch = rawVal.match(/^([^\d.-]*)([\d.]+)(.*)$/);
      let displayVal = rawVal;
      if (numMatch) {
        const prefix = numMatch[1];
        const targetNum = parseFloat(numMatch[2]);
        const suffix = numMatch[3];
        const countT = easeOutCubic((sceneElapsed - 0.15) / 1.35);
        const current = targetNum * countT;
        const formatted = Number.isInteger(targetNum)
          ? Math.round(current).toString()
          : current.toFixed(1);
        displayVal = `${prefix}${formatted}${suffix}`;
      }

      // Glowing card behind metric
      const cardW = Math.min(contentMaxW, (isPortrait ? 600 : 760) * scale);
      const cardH = (isPortrait ? 310 : 280) * scale;
      const cardScale = 0.92 + 0.08 * easeOutBack(sceneElapsed / 0.6);

      ctx.save();
      ctx.translate(cx, cy + 15 * scale);
      ctx.scale(cardScale, cardScale);

      drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 28 * scale);
      ctx.fillStyle = theme.surface;
      ctx.fill();
      ctx.strokeStyle = theme.surfaceBorder;
      ctx.lineWidth = 2 * scale;
      ctx.stroke();

      const statSize = Math.round((isPortrait ? 110 : 124) * scale);
      ctx.font = `900 ${statSize}px ${FONT_STACK}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = theme.primary;
      ctx.fillText(displayVal, 0, -28 * scale);

      const hSize = Math.round((isPortrait ? 28 : 30) * scale);
      ctx.font = `700 ${hSize}px ${FONT_STACK}`;
      ctx.fillStyle = theme.textPrimary;
      const titleLines = wrapText(ctx, scene.headline, cardW - 64 * scale, 2);
      titleLines.forEach((line, i) => {
        ctx.fillText(line, 0, (56 + i * (hSize * 1.25)) * scale);
      });

      ctx.restore();

      if (scene.statLabel) {
        const lblSize = Math.round(20 * scale);
        ctx.font = `500 ${lblSize}px ${FONT_STACK}`;
        ctx.fillStyle = theme.textMuted;
        ctx.textAlign = "center";
        ctx.fillText(scene.statLabel, cx, cy + cardH / 2 + 54 * scale);
      }
      break;
    }

    case "feature-cards": {
      const topY = (isPortrait ? 185 : 95) * scale;
      drawBadge(ctx, scene.badge || "FEATURES", cx, topY, theme, scale, enterT);

      const hSize = Math.round((isPortrait ? 38 : 44) * scale);
      ctx.font = `800 ${hSize}px ${FONT_STACK}`;
      ctx.fillStyle = theme.textPrimary;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const hLines = wrapText(ctx, scene.headline, contentMaxW, 2);
      hLines.forEach((l, i) => {
        ctx.fillText(l, cx, topY + (78 + i * (hSize * 1.25)) * scale);
      });

      const items = (scene.items && scene.items.length > 0 ? scene.items : ["Fast", "Smart", "Free"]).slice(0, 3);
      const gap = 22 * scale;
      const cardsStartY = topY + (hLines.length * hSize * 1.25 + 105) * scale;

      if (isPortrait) {
        const cardW = contentMaxW;
        const cardH = 155 * scale;
        items.forEach((item, i) => {
          const ct = easeOutBack((sceneElapsed - 0.25 - i * 0.16) / 0.55);
          const y = cardsStartY + i * (cardH + gap) + (1 - clamp01(ct)) * 40 * scale;
          ctx.save();
          ctx.globalAlpha *= clamp01(ct);
          drawRoundedRect(ctx, cx - cardW / 2, y, cardW, cardH, 22 * scale);
          ctx.fillStyle = theme.surface;
          ctx.fill();
          ctx.strokeStyle = theme.surfaceBorder;
          ctx.lineWidth = 1.8 * scale;
          ctx.stroke();

          // Number pill
          drawRoundedRect(ctx, cx - cardW / 2 + 24 * scale, y + cardH / 2 - 24 * scale, 48 * scale, 48 * scale, 14 * scale);
          ctx.fillStyle = theme.primary;
          ctx.fill();
          ctx.font = `800 ${Math.round(22 * scale)}px ${FONT_STACK}`;
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.fillText(`0${i + 1}`, cx - cardW / 2 + 48 * scale, y + cardH / 2 + 1);

          ctx.font = `700 ${Math.round(24 * scale)}px ${FONT_STACK}`;
          ctx.fillStyle = theme.textPrimary;
          ctx.textAlign = "left";
          const iLines = wrapText(ctx, item, cardW - 115 * scale, 2);
          iLines.forEach((il, li) => {
            ctx.fillText(il, cx - cardW / 2 + 92 * scale, y + cardH / 2 - ((iLines.length - 1) * 16 * scale) + li * 32 * scale);
          });
          ctx.restore();
        });
      } else {
        const cardW = (contentMaxW - gap * (items.length - 1)) / items.length;
        const cardH = 260 * scale;
        const totalRowW = items.length * cardW + (items.length - 1) * gap;
        const startX = cx - totalRowW / 2;

        items.forEach((item, i) => {
          const ct = easeOutBack((sceneElapsed - 0.25 - i * 0.16) / 0.55);
          const x = startX + i * (cardW + gap);
          const y = cardsStartY + (1 - clamp01(ct)) * 45 * scale;
          ctx.save();
          ctx.globalAlpha *= clamp01(ct);
          drawRoundedRect(ctx, x, y, cardW, cardH, 24 * scale);
          ctx.fillStyle = theme.surface;
          ctx.fill();
          ctx.strokeStyle = theme.surfaceBorder;
          ctx.lineWidth = 1.8 * scale;
          ctx.stroke();

          // Number badge
          drawRoundedRect(ctx, x + 26 * scale, y + 26 * scale, 52 * scale, 52 * scale, 16 * scale);
          ctx.fillStyle = theme.primary;
          ctx.fill();
          ctx.font = `800 ${Math.round(22 * scale)}px ${FONT_STACK}`;
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.fillText(`0${i + 1}`, x + 52 * scale, y + 53 * scale);

          ctx.font = `700 ${Math.round(24 * scale)}px ${FONT_STACK}`;
          ctx.fillStyle = theme.textPrimary;
          ctx.textAlign = "left";
          const iLines = wrapText(ctx, item, cardW - 52 * scale, 3);
          iLines.forEach((il, li) => {
            ctx.fillText(il, x + 26 * scale, y + (120 + li * 34) * scale);
          });
          ctx.restore();
        });
      }
      break;
    }

    case "bar-chart": {
      const topY = (isPortrait ? 170 : 85) * scale;
      drawBadge(ctx, scene.badge || "ANALYTICS", cx, topY, theme, scale, enterT);

      const hSize = Math.round((isPortrait ? 38 : 44) * scale);
      ctx.font = `800 ${hSize}px ${FONT_STACK}`;
      ctx.fillStyle = theme.textPrimary;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const hLines = wrapText(ctx, scene.headline, contentMaxW, 2);
      hLines.forEach((l, i) => {
        ctx.fillText(l, cx, topY + (76 + i * (hSize * 1.25)) * scale);
      });

      const data =
        scene.chartData && scene.chartData.length > 0
          ? scene.chartData
          : [
              { label: "Manual", value: 28 },
              { label: "Basic", value: 58 },
              { label: "AI Studio", value: 96 },
            ];

      const chartW = Math.min(contentMaxW, (isPortrait ? 600 : 840) * scale);
      const chartH = (isPortrait ? 380 : 300) * scale;
      const baseY = cy + (isPortrait ? 250 : 210) * scale;
      const startX = cx - chartW / 2;

      // Baseline
      ctx.strokeStyle = theme.surfaceBorder;
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.moveTo(startX, baseY);
      ctx.lineTo(startX + chartW, baseY);
      ctx.stroke();

      const colW = chartW / data.length;
      const barW = Math.min(120 * scale, colW * 0.56);

      data.forEach((d, i) => {
        const growT = easeOutCubic((sceneElapsed - 0.25 - i * 0.18) / 0.85);
        const hVal = (Math.max(10, Math.min(100, d.value)) / 100) * chartH * growT;
        const bx = startX + i * colW + (colW - barW) / 2;
        const by = baseY - hVal;

        drawRoundedRect(ctx, bx, by, barW, Math.max(8, hVal), 14 * scale);
        ctx.fillStyle = i === data.length - 1 ? theme.primary : theme.secondary;
        ctx.fill();

        // Value above bar
        ctx.font = `800 ${Math.round(24 * scale)}px ${FONT_STACK}`;
        ctx.fillStyle = theme.textPrimary;
        ctx.textAlign = "center";
        ctx.fillText(`${Math.round(d.value * growT)}%`, bx + barW / 2, by - 22 * scale);

        // Label below bar
        ctx.font = `600 ${Math.round(20 * scale)}px ${FONT_STACK}`;
        ctx.fillStyle = theme.textMuted;
        ctx.fillText(d.label, bx + barW / 2, baseY + 34 * scale);
      });
      break;
    }

    case "comparison": {
      const topY = (isPortrait ? 175 : 90) * scale;
      drawBadge(ctx, scene.badge || "COMPARISON", cx, topY, theme, scale, enterT);

      const hSize = Math.round((isPortrait ? 38 : 44) * scale);
      ctx.font = `800 ${hSize}px ${FONT_STACK}`;
      ctx.fillStyle = theme.textPrimary;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const hLines = wrapText(ctx, scene.headline, contentMaxW, 2);
      hLines.forEach((l, i) => {
        ctx.fillText(l, cx, topY + (76 + i * (hSize * 1.25)) * scale);
      });

      const leftText = scene.items?.[0] || "Hours of manual keyframing & costly tools";
      const rightText = scene.items?.[1] || "Instant AI scenes & 1-click HD export";
      const gap = 24 * scale;
      const boxStartY = topY + (hLines.length * hSize * 1.25 + 100) * scale;

      if (scene.tableRows && scene.tableRows.length > 0) {
        // Animated Studio Comparison Table (Header + Sequential Popping Rows)
        const tableW = Math.min(contentMaxW, (isPortrait ? 650 : 920) * scale);
        const tableX = cx - tableW / 2;
        const headerH = 62 * scale;
        const rowH = (isPortrait ? 78 : 74) * scale;
        const rows = scene.tableRows.slice(0, 4);
        const totalH = headerH + rows.length * rowH + 14 * scale;
        const col1W = tableW * 0.28;
        const col2W = tableW * 0.36;
        const col3W = tableW * 0.36;

        ctx.save();
        ctx.shadowColor = theme.isLight ? "rgba(15, 23, 42, 0.1)" : "rgba(0, 0, 0, 0.45)";
        ctx.shadowBlur = 28 * scale;
        ctx.shadowOffsetY = 12 * scale;
        drawRoundedRect(ctx, tableX, boxStartY, tableW, totalH, 22 * scale);
        ctx.fillStyle = theme.isLight ? "#ffffff" : theme.surface;
        ctx.fill();
        ctx.restore();

        drawRoundedRect(ctx, tableX, boxStartY, tableW, totalH, 22 * scale);
        ctx.strokeStyle = theme.surfaceBorder;
        ctx.lineWidth = 2 * scale;
        ctx.stroke();

        // Table Header Bar
        drawRoundedRect(ctx, tableX + 6 * scale, boxStartY + 6 * scale, tableW - 12 * scale, headerH - 6 * scale, 16 * scale);
        ctx.fillStyle = theme.isLight ? "#f1f5f9" : "rgba(255,255,255,0.06)";
        ctx.fill();

        const headerFont = Math.round((isPortrait ? 19 : 21) * scale);
        ctx.font = `800 ${headerFont}px ${FONT_STACK}`;
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        ctx.fillStyle = theme.textMuted;
        ctx.fillText("বিষয়", tableX + 22 * scale, boxStartY + headerH / 2 + 2 * scale);

        ctx.textAlign = "center";
        ctx.fillStyle = "#ef4444";
        ctx.fillText(`✕ ${scene.leftTitle || "আগে"}`, tableX + col1W + col2W / 2, boxStartY + headerH / 2 + 2 * scale);

        ctx.fillStyle = "#10b981";
        ctx.fillText(`✓ ${scene.rightTitle || "এখন"}`, tableX + col1W + col2W + col3W / 2, boxStartY + headerH / 2 + 2 * scale);

        // Sequential Animated Rows
        rows.forEach((row, rIdx) => {
          const rt = easeOutBack((sceneElapsed - 0.25 - rIdx * 0.28) / 0.45);
          const ry = boxStartY + headerH + 6 * scale + rIdx * rowH;
          ctx.save();
          ctx.globalAlpha *= clamp01(rt);
          const slideX = (1 - clamp01(rt)) * 28 * scale;

          // Subtle row divider
          if (rIdx > 0) {
            ctx.strokeStyle = theme.surfaceBorder;
            ctx.lineWidth = 1.2 * scale;
            ctx.beginPath();
            ctx.moveTo(tableX + 18 * scale, ry);
            ctx.lineTo(tableX + tableW - 18 * scale, ry);
            ctx.stroke();
          }

          // Highlighted emerald pill behind colB
          drawRoundedRect(
            ctx,
            tableX + col1W + col2W + 8 * scale + slideX,
            ry + 12 * scale,
            col3W - 20 * scale,
            rowH - 24 * scale,
            12 * scale
          );
          ctx.fillStyle = theme.isLight ? "rgba(16, 185, 129, 0.12)" : "rgba(16, 185, 129, 0.18)";
          ctx.fill();

          const cellFont = Math.round((isPortrait ? 18 : 20) * scale);
          ctx.font = `800 ${cellFont}px ${FONT_STACK}`;
          ctx.textBaseline = "middle";
          ctx.textAlign = "left";
          ctx.fillStyle = theme.textPrimary;
          ctx.fillText(row.label, tableX + 22 * scale + slideX, ry + rowH / 2);

          ctx.font = `600 ${Math.round((isPortrait ? 17 : 19) * scale)}px ${FONT_STACK}`;
          ctx.textAlign = "center";
          ctx.fillStyle = theme.textMuted;
          ctx.fillText(row.colA, tableX + col1W + col2W / 2 + slideX, ry + rowH / 2);

          ctx.font = `800 ${Math.round((isPortrait ? 17 : 19) * scale)}px ${FONT_STACK}`;
          ctx.fillStyle = theme.isLight ? "#047857" : "#34d399";
          ctx.fillText(row.colB, tableX + col1W + col2W + col3W / 2 + slideX, ry + rowH / 2);

          ctx.restore();
        });
        break;
      }

      const panels = [
        {
          title: scene.leftTitle || "Before",
          body: leftText,
          accent: "#ef4444",
          symbol: "✕",
        },
        {
          title: scene.rightTitle || "After",
          body: rightText,
          accent: "#10b981",
          symbol: "✓",
        },
      ];

      panels.forEach((p, idx) => {
        const pt = easeOutBack((sceneElapsed - 0.25 - idx * 0.22) / 0.55);
        const bw = isPortrait ? contentMaxW : (contentMaxW - gap) / 2;
        const bh = isPortrait ? 210 * scale : 270 * scale;
        const bx = isPortrait ? cx - bw / 2 : cx - contentMaxW / 2 + idx * (bw + gap);
        const by = isPortrait ? boxStartY + idx * (bh + gap) : boxStartY;

        ctx.save();
        ctx.globalAlpha *= clamp01(pt);
        drawRoundedRect(ctx, bx, by + (1 - clamp01(pt)) * 30 * scale, bw, bh, 24 * scale);
        ctx.fillStyle = theme.surface;
        ctx.fill();
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 2.2 * scale;
        ctx.stroke();

        const yOff = by + (1 - clamp01(pt)) * 30 * scale;
        ctx.font = `800 ${Math.round(24 * scale)}px ${FONT_STACK}`;
        ctx.fillStyle = p.accent;
        ctx.textAlign = "left";
        ctx.fillText(`${p.symbol}  ${p.title}`, bx + 28 * scale, yOff + 46 * scale);

        ctx.font = `600 ${Math.round(25 * scale)}px ${FONT_STACK}`;
        ctx.fillStyle = theme.textPrimary;
        const bLines = wrapText(ctx, p.body, bw - 56 * scale, 3);
        bLines.forEach((bl, bi) => {
          ctx.fillText(bl, bx + 28 * scale, yOff + (105 + bi * 36) * scale);
        });
        ctx.restore();
      });
      break;
    }

    case "checklist": {
      const topY = (isPortrait ? 175 : 90) * scale;
      drawBadge(ctx, scene.badge || "CHECKLIST", cx, topY, theme, scale, enterT);

      const hSize = Math.round((isPortrait ? 38 : 44) * scale);
      ctx.font = `800 ${hSize}px ${FONT_STACK}`;
      ctx.fillStyle = theme.textPrimary;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const hLines = wrapText(ctx, scene.headline, contentMaxW, 2);
      hLines.forEach((l, i) => {
        ctx.fillText(l, cx, topY + (76 + i * (hSize * 1.25)) * scale);
      });

      const items = (scene.items && scene.items.length > 0
        ? scene.items
        : ["Paste your script", "Pick a SaaS theme", "Export HD video"]
      ).slice(0, 4);

      const listW = Math.min(contentMaxW, (isPortrait ? 620 : 820) * scale);
      const rowH = 74 * scale;
      const gap = 18 * scale;
      const startY = topY + (hLines.length * hSize * 1.25 + 95) * scale;

      items.forEach((item, i) => {
        const rt = easeOutCubic((sceneElapsed - 0.25 - i * 0.28) / 0.45);
        const rx = cx - listW / 2 + (1 - rt) * -40 * scale;
        const ry = startY + i * (rowH + gap);

        ctx.save();
        ctx.globalAlpha *= rt;
        drawRoundedRect(ctx, rx, ry, listW, rowH, 18 * scale);
        ctx.fillStyle = theme.surface;
        ctx.fill();
        ctx.strokeStyle = theme.surfaceBorder;
        ctx.lineWidth = 1.6 * scale;
        ctx.stroke();

        // Check circle
        ctx.beginPath();
        ctx.arc(rx + 38 * scale, ry + rowH / 2, 18 * scale, 0, Math.PI * 2);
        ctx.fillStyle = theme.secondary;
        ctx.fill();
        ctx.font = `900 ${Math.round(18 * scale)}px ${FONT_STACK}`;
        ctx.fillStyle = "#04120e";
        ctx.textAlign = "center";
        ctx.fillText("✓", rx + 38 * scale, ry + rowH / 2 + 1);

        ctx.font = `700 ${Math.round(23 * scale)}px ${FONT_STACK}`;
        ctx.fillStyle = theme.textPrimary;
        ctx.textAlign = "left";
        ctx.fillText(item.slice(0, 56), rx + 74 * scale, ry + rowH / 2 + 1);
        ctx.restore();
      });
      break;
    }

    case "quote-spotlight": {
      // Pulsing Question / Focus Circle with 3 Expanding Concentric Radar Rings (00:04-00:06 look!)
      const ringCy = cy - (isPortrait ? 130 : 85) * scale;
      const coreR = (isPortrait ? 92 : 76) * scale;
      const pop = easeOutBack(sceneElapsed / 0.5);

      ctx.save();
      // 3 Expanding Concentric Radar Rings
      for (let i = 1; i <= 3; i++) {
        const ringPulse = (globalTime * 0.6 + i * 0.33) % 1;
        const rr = coreR + i * 44 * scale + ringPulse * 18 * scale;
        ctx.beginPath();
        ctx.arc(cx, ringCy, rr, 0, Math.PI * 2);
        ctx.strokeStyle = theme.primary;
        ctx.globalAlpha = (1 - i * 0.25) * 0.32;
        ctx.lineWidth = 3 * scale;
        ctx.stroke();
      }

      // Main Glowing Blue/Primary Circle
      ctx.globalAlpha = 1;
      ctx.translate(cx, ringCy);
      ctx.scale(Math.max(0.1, pop), Math.max(0.1, pop));
      ctx.shadowColor = theme.isLight ? "rgba(37, 99, 235, 0.28)" : "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 32 * scale;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fillStyle = theme.primary;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Crisp Bold "?" or Emoji inside
      ctx.font = `900 ${Math.round(coreR * 1.15)}px ${FONT_STACK}`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const sym = /\?|কেন|কি|কী|চাও|পারছো/.test(scene.headline) ? "?" : scene.emoji || "?";
      ctx.fillText(sym, 0, 4 * scale);
      ctx.restore();

      // Bold Two-Color Headline underneath (last word highlighted in primary color!)
      const hSize = Math.round((isPortrait ? 48 : 56) * scale);
      ctx.save();
      ctx.font = `900 ${hSize}px ${FONT_STACK}`;
      const words = scene.headline.trim().split(/\s+/).filter(Boolean);
      const totalW = ctx.measureText(scene.headline).width;
      const textY = ringCy + coreR + (isPortrait ? 120 : 95) * scale;
      if (totalW <= contentMaxW && words.length >= 2) {
        let curX = cx - totalW / 2;
        const spW = ctx.measureText(" ").width;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        words.forEach((w, wi) => {
          ctx.fillStyle = wi === words.length - 1 ? theme.primary : theme.textPrimary;
          ctx.fillText(w, curX, textY);
          curX += ctx.measureText(w).width + spW;
        });
      } else {
        ctx.fillStyle = theme.textPrimary;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const qLines = wrapText(ctx, scene.headline, contentMaxW, 3);
        qLines.forEach((ql, i) => {
          ctx.fillText(ql, cx, textY + i * hSize * 1.24);
        });
      }
      ctx.restore();
      break;
    }

    case "timeline-steps": {
      const topY = (isPortrait ? 175 : 95) * scale;
      drawBadge(ctx, scene.badge || "3-STEP FLOW", cx, topY, theme, scale, enterT);

      const hSize = Math.round((isPortrait ? 38 : 44) * scale);
      ctx.font = `800 ${hSize}px ${FONT_STACK}`;
      ctx.fillStyle = theme.textPrimary;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const hLines = wrapText(ctx, scene.headline, contentMaxW, 2);
      hLines.forEach((l, i) => {
        ctx.fillText(l, cx, topY + (76 + i * (hSize * 1.25)) * scale);
      });

      const steps = (scene.items && scene.items.length > 0
        ? scene.items
        : ["Input Script", "AI Generates Scenes", "Download Video"]
      ).slice(0, 3);

      const lineProgress = easeOutCubic((sceneElapsed - 0.2) / 1.1);

      if (isPortrait) {
        const startY = topY + 220 * scale;
        const stepGap = 180 * scale;
        const lineX = cx - contentMaxW / 2 + 44 * scale;

        ctx.strokeStyle = theme.primary;
        ctx.lineWidth = 4 * scale;
        ctx.beginPath();
        ctx.moveTo(lineX, startY);
        ctx.lineTo(lineX, startY + stepGap * (steps.length - 1) * lineProgress);
        ctx.stroke();

        steps.forEach((st, i) => {
          const sy = startY + i * stepGap;
          const nt = easeOutBack((sceneElapsed - 0.25 - i * 0.25) / 0.45);
          ctx.save();
          ctx.globalAlpha *= clamp01(nt);
          ctx.beginPath();
          ctx.arc(lineX, sy, 28 * scale, 0, Math.PI * 2);
          ctx.fillStyle = theme.primary;
          ctx.fill();
          ctx.font = `800 ${Math.round(22 * scale)}px ${FONT_STACK}`;
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.fillText(`${i + 1}`, lineX, sy + 1);

          ctx.font = `700 ${Math.round(26 * scale)}px ${FONT_STACK}`;
          ctx.fillStyle = theme.textPrimary;
          ctx.textAlign = "left";
          const sLines = wrapText(ctx, st, contentMaxW - 110 * scale, 2);
          sLines.forEach((sl, li) => {
            ctx.fillText(sl, lineX + 52 * scale, sy - ((sLines.length - 1) * 16 * scale) + li * 34 * scale);
          });
          ctx.restore();
        });
      } else {
        const lineY = cy + 35 * scale;
        const spanW = contentMaxW * 0.8;
        const startX = cx - spanW / 2;
        const stepXGap = spanW / (steps.length - 1 || 1);

        // Connecting progress rail
        ctx.strokeStyle = theme.surfaceBorder;
        ctx.lineWidth = 4 * scale;
        ctx.beginPath();
        ctx.moveTo(startX, lineY);
        ctx.lineTo(startX + spanW, lineY);
        ctx.stroke();

        ctx.strokeStyle = theme.primary;
        ctx.beginPath();
        ctx.moveTo(startX, lineY);
        ctx.lineTo(startX + spanW * lineProgress, lineY);
        ctx.stroke();

        steps.forEach((st, i) => {
          const sx = startX + i * stepXGap;
          const nt = easeOutBack((sceneElapsed - 0.25 - i * 0.25) / 0.45);
          ctx.save();
          ctx.globalAlpha *= clamp01(nt);
          ctx.beginPath();
          ctx.arc(sx, lineY, 34 * scale, 0, Math.PI * 2);
          ctx.fillStyle = theme.primary;
          ctx.fill();
          ctx.font = `800 ${Math.round(24 * scale)}px ${FONT_STACK}`;
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.fillText(`${i + 1}`, sx, lineY + 1);

          ctx.font = `700 ${Math.round(22 * scale)}px ${FONT_STACK}`;
          ctx.fillStyle = theme.textPrimary;
          const sLines = wrapText(ctx, st, 250 * scale, 3);
          sLines.forEach((sl, li) => {
            ctx.fillText(sl, sx, lineY + (74 + li * 30) * scale);
          });
          ctx.restore();
        });
      }
      break;
    }

    case "cta-outro": {
      const badgeY = cy - (isPortrait ? 210 : 155) * scale;
      drawBadge(ctx, scene.badge || "GET STARTED", cx, badgeY, theme, scale, enterT);

      const hSize = Math.round((isPortrait ? 48 : 56) * scale);
      ctx.font = `800 ${hSize}px ${FONT_STACK}`;
      ctx.fillStyle = theme.textPrimary;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const hLines = wrapText(ctx, scene.headline, contentMaxW, 3);
      const lineH = hSize * 1.24;
      const startY = cy - 45 * scale - ((hLines.length - 1) * lineH) / 2;
      hLines.forEach((l, i) => {
        ctx.fillText(l, cx, startY + i * lineH);
      });

      if (scene.subtitle) {
        ctx.font = `500 ${Math.round(23 * scale)}px ${FONT_STACK}`;
        ctx.fillStyle = theme.textMuted;
        ctx.fillText(scene.subtitle, cx, startY + hLines.length * lineH + 14 * scale);
      }

      // Pulsing CTA Pill Button
      const pulse = 1 + 0.035 * Math.sin(globalTime * 6);
      const btnText = scene.ctaText || "chefmizan.cyou";
      ctx.font = `800 ${Math.round(26 * scale)}px ${FONT_STACK}`;
      const btnW = Math.max(260 * scale, ctx.measureText(btnText).width + 88 * scale);
      const btnH = 68 * scale;
      const btnY = cy + (isPortrait ? 155 : 120) * scale;

      ctx.save();
      ctx.translate(cx, btnY);
      ctx.scale(pulse, pulse);
      drawRoundedRect(ctx, -btnW / 2, -btnH / 2, btnW, btnH, btnH / 2);
      ctx.fillStyle = theme.primary;
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(btnText, 0, 1);
      ctx.restore();
      break;
    }
  }
  } // end shouldDrawMain

  // Custom uploaded scene image (full-focus or floating card)
  if (sceneImage && sceneImage.complete && sceneImage.naturalWidth > 0) {
    const imgT = easeOutBack(sceneElapsed / 0.55);
    const maxW = shouldDrawMain ? width * (isPortrait ? 0.52 : 0.32) : width * 0.78;
    const maxH = shouldDrawMain ? height * (isPortrait ? 0.24 : 0.38) : height * 0.58;
    const ratio = Math.min(maxW / sceneImage.naturalWidth, maxH / sceneImage.naturalHeight);
    const drawW = sceneImage.naturalWidth * ratio;
    const drawH = sceneImage.naturalHeight * ratio;
    const imgX = shouldDrawMain ? (isPortrait ? cx - drawW / 2 : width - drawW - 44 * scale) : cx - drawW / 2;
    const imgY = shouldDrawMain ? (isPortrait ? height - drawH - 185 * scale : 52 * scale) : cy - drawH / 2 - 20 * scale;

    ctx.save();
    ctx.globalAlpha *= clamp01(imgT);
    drawRoundedRect(ctx, imgX, imgY, drawW, drawH, 20 * scale);
    ctx.clip();
    ctx.drawImage(sceneImage, imgX, imgY, drawW, drawH);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha *= clamp01(imgT);
    drawRoundedRect(ctx, imgX, imgY, drawW, drawH, 20 * scale);
    ctx.strokeStyle = theme.surfaceBorder;
    ctx.lineWidth = 2.5 * scale;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  // Word-by-word animated bottom subtitles (like Clean Explainer / Caption Focus)
  if (showCaptions && scene.spokenWords && scene.spokenWords.length > 0) {
    const visibleWords = scene.spokenWords.filter((w) => !/^\[.*\]$/.test(w.word));
    if (visibleWords.length > 0) {
      // Find active word index based on globalTime (fallback to proportional sceneElapsed)
      let activeIdx = visibleWords.findIndex(
        (w) => globalTime >= w.start && globalTime <= w.end + 0.15
      );
      if (activeIdx === -1) {
        const progressRatio = clamp01(sceneElapsed / Math.max(0.5, scene.duration));
        activeIdx = Math.min(
          visibleWords.length - 1,
          Math.floor(progressRatio * visibleWords.length)
        );
      }

      // Show a clean 4-word sliding window around activeIdx
      const windowSize = isPortrait ? 4 : 6;
      const chunkStart = Math.floor(activeIdx / windowSize) * windowSize;
      const chunk = visibleWords.slice(chunkStart, chunkStart + windowSize);

      const capFontSize = Math.round((isPortrait ? 31 : 29) * scale);
      ctx.save();
      ctx.font = `800 ${capFontSize}px ${FONT_STACK}`;
      const fullLine = chunk.map((w) => w.word).join(" ");
      const totalW = ctx.measureText(fullLine).width;
      const capY = height - (isPortrait ? 150 : 72) * scale;

      // Subtle pill backdrop ONLY on dark themes; pure ultra-clean typography on light themes!
      if (!theme.isLight) {
        const padX = 24 * scale;
        const pillH = capFontSize * 1.75;
        drawRoundedRect(ctx, cx - totalW / 2 - padX, capY - pillH / 2, totalW + padX * 2, pillH, 16 * scale);
        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.fill();
      }

      let curX = cx - totalW / 2;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const spaceW = ctx.measureText(" ").width;

      chunk.forEach((w, i) => {
        const wordGlobalIdx = chunkStart + i;
        const isCurrent = wordGlobalIdx === activeIdx;
        const isUpcoming = wordGlobalIdx > activeIdx;
        const ww = ctx.measureText(w.word).width;
        if (isCurrent) {
          ctx.fillStyle = theme.primary;
          ctx.globalAlpha = 1;
        } else if (isUpcoming) {
          ctx.fillStyle = theme.isLight ? "#64748b" : "#cbd5e1";
          ctx.globalAlpha = 0.48;
        } else {
          ctx.fillStyle = theme.isLight ? "#0f172a" : "#f8fafc";
          ctx.globalAlpha = 1;
        }
        ctx.fillText(w.word, curX, capY + 1);
        curX += ww + spaceW;
      });
      ctx.restore();
    }
  }

  // Tiny subtle corner watermark for Free plan (edge-placed so quality stays clean & croppable)
  if (brandWatermark) {
    ctx.save();
    ctx.font = `600 ${Math.max(10, Math.round(11 * scale))}px ${FONT_STACK}`;
    ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.38)" : "rgba(248,250,252,0.38)";
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText(brandWatermark, width - 14 * scale, height - 12 * scale);
    ctx.restore();
  }

  // Bottom global progress bar
  const progress = totalDuration > 0 ? clamp01(globalTime / totalDuration) : 0;
  ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.1)";
  ctx.fillRect(0, height - 6 * scale, width, 6 * scale);
  ctx.fillStyle = theme.primary;
  ctx.fillRect(0, height - 6 * scale, width * progress, 6 * scale);
}
