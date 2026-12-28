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

  const isDark = input.dark === true;
  const bg = isDark ? "#0F100D" : "#F5F2EA";
  const ink = isDark ? "#EFECE4" : "#1B1B18";
  const muted = isDark ? "#A8A599" : "#525048";
  const rule = isDark ? "#2A2D26" : "#D6D1C4";
  const accent = isDark ? "#95AD80" : "#384B2A";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = rule;
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  // Header eyebrow
  ctx.fillStyle = accent;
  ctx.font = '400 22px "IBMPlexMono_400Regular", monospace';
  ctx.fillText(input.eyebrow.toUpperCase(), 110, 146);

  ctx.fillStyle = rule;
  ctx.fillRect(110, 174, W - 220, 2);

  // Speaker
  ctx.fillStyle = muted;
  ctx.font = '400 20px "IBMPlexMono_400Regular", monospace';
  ctx.fillText(`${input.verse.speaker.toUpperCase()} SPEAKS`, 110, 240);

  let y = 320;
  const contentW = W - 220;

  // Sanskrit
  ctx.fillStyle = ink;
  ctx.font = '400 38px "NotoSerifDevanagari_400Regular", serif';
  for (const line of wrapText(ctx, input.verse.sanskrit, contentW).slice(0, 6)) {
    ctx.fillText(line, 110, y);
    y += 62;
  }

  y += 28;
  // IAST
  ctx.fillStyle = muted;
  ctx.font = 'italic 400 26px "Newsreader_400Regular_Italic", serif';
  for (const line of wrapText(ctx, input.verse.transliteration_iast, contentW).slice(0, 5)) {
    ctx.fillText(line, 110, y);
    y += 40;
  }

  y += 34;
  // English
  ctx.fillStyle = ink;
  ctx.font = '400 36px "Newsreader_400Regular", serif';
  for (const line of wrapText(ctx, input.verse.translation_en, contentW).slice(0, 10)) {
    ctx.fillText(line, 110, y);
    y += 52;
  }

  // Footer
  ctx.fillStyle = rule;
  ctx.fillRect(110, H - 180, W - 220, 2);
  ctx.fillStyle = accent;
  ctx.font = '400 24px "IBMPlexMono_400Regular", monospace';
  ctx.fillText(`BG ${input.verse.id}`, 110, H - 122);

  const brand = "ANUSHASAN";
  const brandW = ctx.measureText(brand).width;
  ctx.fillStyle = muted;
  ctx.fillText(brand, W - 110 - brandW, H - 122);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b), "image/png");
  });
  if (!blob) {
    throw new Error("Could not encode PNG card.");
  }

  const filename = `anushasan-bg-${input.verse.id.replace(".", "-")}.png`;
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
