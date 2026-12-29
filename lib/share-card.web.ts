import type { GitaVerse } from "./types";

export interface ShareVerseCardInput {
  verse: GitaVerse;
  eyebrow: string;
  dark?: boolean;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export async function shareVerseCard(input: ShareVerseCardInput): Promise<string> {
  if (typeof document === "undefined") {
    return "Unavailable.";
  }

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas context unavailable.");
  }

  const isDark = input.dark !== false;
  const bg = isDark ? "#030508" : "#F6F4EE";
  const cardBg = isDark ? "#0B1E2D" : "#FFFFFF";
  const ink = isDark ? "#F4F7FB" : "#12161C";
  const muted = isDark ? "#9AA8BA" : "#4F5965";
  const rule = isDark ? "#223042" : "#D8D6CE";
  const accent = isDark ? "#4CC9FF" : "#035C8E";
  const gold = isDark ? "#F5C469" : "#7A5208";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Gallery sanctuary rounded panel
  const cardX = 64;
  const cardY = 160;
  const cardW = W - 128;
  const cardH = H - 340;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.strokeStyle = rule;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle concentric mandala watermark clipped inside top-right corner of card
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.clip();
  ctx.globalAlpha = isDark ? 0.14 : 0.11;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  const cx = cardX + cardW - 60;
  const cy = cardY + 60;
  for (const r of [240, 172, 102]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeRect(-124, -124, 248, 248);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-124, -124, 248, 248);
  ctx.restore();
  ctx.restore();

  // Top eyebrow above card
  ctx.fillStyle = gold;
  ctx.font = '400 22px "IBMPlexMono_400Regular", monospace';
  ctx.fillText(input.eyebrow.toUpperCase(), cardX + 8, 114);

  // Speaker line inside card
  ctx.fillStyle = accent;
  ctx.font = '400 24px "IBMPlexMono_400Regular", monospace';
  ctx.fillText(
    `${input.verse.speaker} said · Chapter ${input.verse.chapter}, Verse ${input.verse.verse}`,
    cardX + 64,
    cardY + 92
  );

  // Golden horizontal accent rule
  ctx.fillStyle = gold;
  ctx.fillRect(cardX + 64, cardY + 122, 88, 3);

  // Adaptive serif font sizing so long verses fit completely without truncation
  const contentW = cardW - 128;
  let fontSize = 46;
  let lineHeight = 68;
  ctx.font = `400 ${fontSize}px "Newsreader_400Regular", serif`;
  let lines = wrapText(ctx, input.verse.translation_en, contentW);
  if (lines.length > 15) {
    fontSize = 32;
    lineHeight = 48;
    ctx.font = `400 ${fontSize}px "Newsreader_400Regular", serif`;
    lines = wrapText(ctx, input.verse.translation_en, contentW);
  } else if (lines.length > 10) {
    fontSize = 38;
    lineHeight = 56;
    ctx.font = `400 ${fontSize}px "Newsreader_400Regular", serif`;
    lines = wrapText(ctx, input.verse.translation_en, contentW);
  }

  ctx.fillStyle = ink;
  let y = cardY + 216;
  const maxY = cardY + cardH - 64;
  for (const line of lines) {
    if (y > maxY) break;
    ctx.fillText(line, cardX + 64, y);
    y += lineHeight;
  }

  // Footer
  ctx.fillStyle = accent;
  ctx.font = '400 24px "IBMPlexMono_400Regular", monospace';
  ctx.fillText(`BHAGAVAD GITA ${input.verse.id}`, cardX + 8, H - 104);

  const brand = "English Reader · Public Domain";
  const brandW = ctx.measureText(brand).width;
  ctx.fillStyle = muted;
  ctx.fillText(brand, W - cardX - 8 - brandW, H - 104);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b), "image/png");
  });
  if (!blob) {
    throw new Error("Could not encode PNG card.");
  }

  const filename = `bhagavad-gita-${input.verse.id.replace(".", "-")}.png`;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return `Downloaded ${filename}`;
}
