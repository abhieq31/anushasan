import type { GitaVerse } from "./types";

export interface ShareVerseCardInput {
  verse: GitaVerse;
  eyebrow: string;
  dark?: boolean;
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
  const bg = isDark ? "#000000" : "#F5F7FA";
  const cardBg = isDark ? "#0F2734" : "#E6F4FB";
  const ink = isDark ? "#F5F6F8" : "#111315";
  const muted = isDark ? "#9EA3AB" : "#525860";
  const rule = isDark ? "#2C2E33" : "#DDE3EA";
  const accent = isDark ? "#38BDF8" : "#026AA2";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Featured rounded inner panel
  ctx.fillStyle = cardBg;
  ctx.fillRect(64, 180, W - 128, H - 380);
  ctx.strokeStyle = rule;
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 180, W - 128, H - 380);

  // Eyebrow
  ctx.fillStyle = accent;
  ctx.font = '400 24px "IBMPlexMono_400Regular", monospace';
  ctx.fillText(input.eyebrow.toUpperCase(), 110, 128);

  // Speaker line inside card
  ctx.fillStyle = accent;
  ctx.font = '400 26px "IBMPlexMono_400Regular", monospace';
  ctx.fillText(`${input.verse.speaker} said · Chapter ${input.verse.chapter}, Verse ${input.verse.verse}`, 116, 272);

  // English translation only
  ctx.fillStyle = ink;
  ctx.font = '400 46px "Newsreader_400Regular", serif';
  let y = 380;
  const contentW = W - 232;
  for (const line of wrapText(ctx, input.verse.translation_en, contentW).slice(0, 14)) {
    ctx.fillText(line, 116, y);
    y += 66;
  }

  // Footer
  ctx.fillStyle = accent;
  ctx.font = '400 26px "IBMPlexMono_400Regular", monospace';
  ctx.fillText(`Bhagavad Gita ${input.verse.id}`, 64, H - 108);

  const brand = "English Reader";
  const brandW = ctx.measureText(brand).width;
  ctx.fillStyle = muted;
  ctx.fillText(brand, W - 64 - brandW, H - 108);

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
