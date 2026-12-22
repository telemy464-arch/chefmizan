import type { StudioScene, StudioTheme } from "@/data/studioTemplates";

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
  showCaptions?: boolean;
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

  drawAmbientBackground(ctx, width, height, theme, globalTime);

  ctx.save();
  ctx.globalAlpha = sceneAlpha;

  const contentMaxW = width * (isPortrait ? 0.86 : 0.78);
  const shouldDrawMain = scene.showMainAnimation !== false || !sceneImage;

  if (shouldDrawMain) {
  switch (scene.template) {
    case "hero-title": {
      const badgeY = cy - (isPortrait ? 210 : 145) * scale;
      drawBadge(ctx, scene.badge || "AI MOTION STUDIO", cx, badgeY, theme, scale, enterT);

      const hFontSize = Math.round((isPortrait ? 52 : 62) * scale);
      ctx.font = `800 ${hFontSize}px ${FONT_STACK}`;
      const lines = wrapText(ctx, scene.headline, contentMaxW, 3);
      const lineH = hFontSize * 1.24;
      const startY = cy - ((lines.length - 1) * lineH) / 2 - 15 * scale;

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = theme.textPrimary;

      lines.forEach((line, i) => {
        const lt = easeOutCubic((sceneElapsed - 0.12 - i * 0.12) / 0.5);
        ctx.save();
        ctx.globalAlpha *= lt;
        ctx.fillText(line, cx, startY + i * lineH + (1 - lt) * 32 * scale);
        ctx.restore();
      });

      // Accent bar
      const barT = easeOutCubic((sceneElapsed - 0.35) / 0.5);
      const barW = 140 * scale * barT;
      const barY = startY + lines.length * lineH - 12 * scale;
      drawRoundedRect(ctx, cx - barW / 2, barY, Math.max(4, barW), 6 * scale, 3 * scale);
      ctx.fillStyle = theme.primary;
      ctx.fill();

      if (scene.subtitle) {
        const subT = easeOutCubic((sceneElapsed - 0.45) / 0.55);
        const subSize = Math.round((isPortrait ? 24 : 26) * scale);
        ctx.font = `500 ${subSize}px ${FONT_STACK}`;
        ctx.fillStyle = theme.textMuted;
        const subLines = wrapText(ctx, scene.subtitle, contentMaxW * 0.9, 2);
        ctx.save();
        ctx.globalAlpha *= subT;
        subLines.forEach((sl, i) => {
          ctx.fillText(sl, cx, barY + (42 + i * (subSize * 1.35)) * scale + (1 - subT) * 18 * scale);
        });
        ctx.restore();
      }
      break;
    }

    case "kinetic-text": {
      const badgeY = cy - (isPortrait ? 220 : 155) * scale;
      drawBadge(ctx, scene.badge || "KEY POINT", cx, badgeY, theme, scale, enterT);

      const words = scene.headline.trim().split(/\s+/).filter(Boolean);
      const fontSize = Math.round((isPortrait ? 48 : 58) * scale);
      ctx.font = `800 ${fontSize}px ${FONT_STACK}`;
      const lines = wrapText(ctx, scene.headline, contentMaxW, 4);
      const lineH = fontSize * 1.28;
      const startY = cy - ((lines.length - 1) * lineH) / 2;

      let globalWordIdx = 0;
      const activeWordProgress = (sceneElapsed / Math.max(1.2, scene.duration * 0.72)) * words.length;

      lines.forEach((line, lineIdx) => {
        const lineWords = line.split(/\s+/);
        const totalLineW = ctx.measureText(line).width;
        let cursorX = cx - totalLineW / 2;
        const y = startY + lineIdx * lineH;

        lineWords.forEach((word) => {
          const wIdx = globalWordIdx++;
          const popT = easeOutBack((activeWordProgress - wIdx) * 1.4);
          const isHighlighted = Math.floor(activeWordProgress) === wIdx || wIdx === words.length - 1;
          const wordW = ctx.measureText(word).width;
          const spaceW = ctx.measureText(" ").width;

          ctx.save();
          ctx.globalAlpha *= clamp01((activeWordProgress - wIdx + 0.5) * 2);
          ctx.translate(cursorX + wordW / 2, y);
          const s = 0.85 + 0.15 * clamp01(popT);
          ctx.scale(s, s);
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = isHighlighted ? theme.primary : theme.textPrimary;
          ctx.fillText(word, 0, 0);
          ctx.restore();

          cursorX += wordW + spaceW;
        });
      });

      if (scene.subtitle) {
        const subSize = Math.round(22 * scale);
        ctx.font = `500 ${subSize}px ${FONT_STACK}`;
        ctx.fillStyle = theme.textMuted;
        ctx.textAlign = "center";
        ctx.fillText(scene.subtitle, cx, startY + lines.length * lineH + 34 * scale);
      }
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
      const boxStartY = topY + (hLines.length * hSize * 1.25 + 105) * scale;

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
      const cardW = Math.min(contentMaxW, (isPortrait ? 620 : 880) * scale);
      const cardH = (isPortrait ? 420 : 340) * scale;
      const ct = easeOutBack(sceneElapsed / 0.55);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(0.92 + 0.08 * clamp01(ct), 0.92 + 0.08 * clamp01(ct));

      drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 28 * scale);
      ctx.fillStyle = theme.surface;
      ctx.fill();
      ctx.strokeStyle = theme.surfaceBorder;
      ctx.lineWidth = 2 * scale;
      ctx.stroke();

      // Left glowing accent rail
      drawRoundedRect(ctx, -cardW / 2 + 24 * scale, -cardH / 2 + 36 * scale, 8 * scale, cardH - 72 * scale, 4 * scale);
      ctx.fillStyle = theme.primary;
      ctx.fill();

      ctx.font = `900 ${Math.round(78 * scale)}px Georgia, serif`;
      ctx.fillStyle = theme.primary;
      ctx.textAlign = "left";
      ctx.fillText("“", -cardW / 2 + 54 * scale, -cardH / 2 + 82 * scale);

      const qSize = Math.round((isPortrait ? 34 : 38) * scale);
      ctx.font = `700 ${qSize}px ${FONT_STACK}`;
      ctx.fillStyle = theme.textPrimary;
      const qLines = wrapText(ctx, scene.headline, cardW - 110 * scale, 4);
      qLines.forEach((ql, i) => {
        ctx.fillText(ql, -cardW / 2 + 58 * scale, -40 * scale + i * (qSize * 1.32));
      });

      if (scene.subtitle || scene.badge) {
        ctx.font = `600 ${Math.round(20 * scale)}px ${FONT_STACK}`;
        ctx.fillStyle = theme.secondary;
        ctx.fillText(`— ${scene.subtitle || scene.badge}`, -cardW / 2 + 58 * scale, cardH / 2 - 48 * scale);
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

      const capFontSize = Math.round((isPortrait ? 30 : 28) * scale);
      ctx.save();
      ctx.font = `800 ${capFontSize}px ${FONT_STACK}`;
      const fullLine = chunk.map((w) => w.word).join(" ");
      const totalW = ctx.measureText(fullLine).width;
      const capY = height - (isPortrait ? 105 : 64) * scale;

      // Subtle pill backdrop for crisp legibility on any background
      const padX = 24 * scale;
      const pillH = capFontSize * 1.75;
      drawRoundedRect(ctx, cx - totalW / 2 - padX, capY - pillH / 2, totalW + padX * 2, pillH, 16 * scale);
      ctx.fillStyle = theme.isLight ? "rgba(15, 23, 42, 0.08)" : "rgba(0, 0, 0, 0.48)";
      ctx.fill();

      let curX = cx - totalW / 2;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const spaceW = ctx.measureText(" ").width;

      chunk.forEach((w, i) => {
        const isCurrent = chunkStart + i === activeIdx;
        const ww = ctx.measureText(w.word).width;
        ctx.fillStyle = isCurrent
          ? theme.primary
          : theme.isLight
            ? "#0f172a"
            : "#f1f5f9";
        ctx.fillText(w.word, curX, capY + 1);
        curX += ww + spaceW;
      });
      ctx.restore();
    }
  }

  // Optional subtle brand label (top-left)
  if (brandWatermark) {
    ctx.save();
    ctx.font = `700 ${Math.round(15 * scale)}px ${FONT_STACK}`;
    ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.45)" : "rgba(248,250,252,0.45)";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(brandWatermark, 26 * scale, 22 * scale);
    ctx.restore();
  }

  // Bottom global progress bar
  const progress = totalDuration > 0 ? clamp01(globalTime / totalDuration) : 0;
  ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.1)";
  ctx.fillRect(0, height - 6 * scale, width, 6 * scale);
  ctx.fillStyle = theme.primary;
  ctx.fillRect(0, height - 6 * scale, width * progress, 6 * scale);
}
