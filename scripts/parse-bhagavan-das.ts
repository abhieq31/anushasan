import fs from "node:fs";
import zlib from "node:zlib";

function decodeUtf16BeHex(hex: string): string {
  const buf = Buffer.from(hex, "hex");
  const start = buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff ? 2 : 0;
  let out = "";
  for (let i = start; i + 1 < buf.length; i += 2) {
    const codeUnit = ((buf[i] ?? 0) << 8) | (buf[i + 1] ?? 0);
    out += String.fromCharCode(codeUnit);
  }
  return out;
}

function getStreamData(body: string): Buffer | null {
  const match = /<<([\s\S]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/.exec(body);
  if (!match) return null;
  const hdr = match[1] ?? "";
  const rawLatin1 = match[2] ?? "";
  const raw = Buffer.from(rawLatin1, "latin1");
  return hdr.includes("/FlateDecode") ? zlib.inflateSync(raw) : raw;
}

function parseToUnicodeCMap(cmapText: string): Map<number, string> {
  const map = new Map<number, string>();
  const bfcharBlocks = cmapText.match(/beginbfchar[\s\S]*?endbfchar/g) ?? [];
  for (const block of bfcharBlocks) {
    for (const m of block.matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
      const keyHex = m[1] ?? "";
      const valHex = m[2] ?? "";
      map.set(Number.parseInt(keyHex, 16), decodeUtf16BeHex(valHex));
    }
  }
  const bfrangeBlocks = cmapText.match(/beginbfrange[\s\S]*?endbfrange/g) ?? [];
  for (const block of bfrangeBlocks) {
    const lines = block.split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      const rangeDirect = /^<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/.exec(line);
      if (rangeDirect) {
        const start = Number.parseInt(rangeDirect[1] ?? "0", 16);
        const end = Number.parseInt(rangeDirect[2] ?? "0", 16);
        const dest = Number.parseInt(rangeDirect[3] ?? "0", 16);
        for (let code = start; code <= end; code++) {
          map.set(code, String.fromCodePoint(dest + (code - start)));
        }
        continue;
      }
      const rangeArray = /^<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*\[(.*)\]/.exec(line);
      if (rangeArray) {
        const start = Number.parseInt(rangeArray[1] ?? "0", 16);
        const vals = Array.from((rangeArray[3] ?? "").matchAll(/<([0-9A-Fa-f]+)>/g)).map(
          (v) => v[1] ?? ""
        );
        for (let i = 0; i < vals.length; i++) {
          map.set(start + i, decodeUtf16BeHex(vals[i] ?? ""));
        }
      }
    }
  }
  return map;
}

const STREAM_TOKEN_RE =
  /\/Span<<\/ActualText<([0-9A-Fa-f]+)>>>\s*BDC|\bEMC\b|(?:1\s+0\s+0\s+1\s+)?(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+T[dm]|\/(F\d+)\s+\d+(?:\.\d+)?\s+Tf|\[([\s\S]*?)\]\s*TJ|<([0-9A-Fa-f]+)>\s*Tj/g;

const COLOPHON_RE =
  /इति\s+श्रीमद्|Thus\s+in\s+the\s+glorious|\bDISCOURSE\b|अध्यायः|अथ\s+(?:प्रथमो|द्वितीयो|तृतीयो|चतुर्थो|पञ्चमो|षष्ठो|सप्तमो|अष्टमो|नवमो|दशमो|एकादशो|द्वादशो|त्रयोदशो|चतुर्दशो|पञ्चदशो|षोडशो|सप्तदशो|अष्टादशो)/;

export function parseBhagavanDasPdf(pdfPath: string, expectedIds: readonly string[]): Record<string, string> {
  const pdfBuf = fs.readFileSync(pdfPath);
  const pdfLatin1 = pdfBuf.toString("latin1");

  const objs = new Map<number, string>();
  for (const m of pdfLatin1.matchAll(/(\d+)\s+0\s+obj\b([\s\S]*?)endobj/g)) {
    const id = Number.parseInt(m[1] ?? "0", 10);
    objs.set(id, m[2] ?? "");
  }

  const fontDictBody = objs.get(1698);
  if (!fontDictBody) {
    throw new Error("Bhagavan Das PDF: missing expected /Font dictionary object 1698");
  }

  const fontCMaps = new Map<string, Map<number, string>>();
  for (const m of fontDictBody.matchAll(/\/(F\d+)\s+(\d+)\s+0\s+R/g)) {
    const fontName = m[1] ?? "";
    const fontObjId = Number.parseInt(m[2] ?? "0", 10);
    const fontBody = objs.get(fontObjId) ?? "";
    const toUnicodeMatch = /\/ToUnicode\s+(\d+)\s+0\s+R/.exec(fontBody);
    if (!toUnicodeMatch) continue;
    const cmapObjId = Number.parseInt(toUnicodeMatch[1] ?? "0", 10);
    const cmapStream = getStreamData(objs.get(cmapObjId) ?? "");
    if (!cmapStream) continue;
    fontCMaps.set(fontName, parseToUnicodeCMap(cmapStream.toString("latin1")));
  }

  const pageObjIds = Array.from(objs.entries())
    .filter(([, body]) => /\/Type\s*\/Page\b/.test(body))
    .sort(([a], [b]) => a - b)
    .map(([id]) => id);

  if (pageObjIds.length < 489) {
    throw new Error(`Bhagavan Das PDF: expected >= 489 pages, found ${pageObjIds.length}`);
  }

  const decodedPages: string[] = [];
  for (let pageIdx = 49; pageIdx < 489; pageIdx++) {
    const poid = pageObjIds[pageIdx];
    const pageBody = poid !== undefined ? objs.get(poid) : undefined;
    if (!pageBody) continue;
    const contentsMatch = /\/Contents\s+(\d+)\s+0\s+R/.exec(pageBody);
    if (!contentsMatch) continue;
    const contentObjId = Number.parseInt(contentsMatch[1] ?? "0", 10);
    const streamData = getStreamData(objs.get(contentObjId) ?? "");
    if (!streamData) continue;

    const streamStr = streamData.toString("latin1");
    let inActualText = false;
    let currentFont = "F1";
    let lastY: number | null = null;
    const chunks: string[] = [];

    STREAM_TOKEN_RE.lastIndex = 0;
    for (const token of streamStr.matchAll(STREAM_TOKEN_RE)) {
      const fullMatch = token[0];
      const actualHex = token[1];
      const yStr = token[3];
      const fontName = token[4];
      const tjArray = token[5];
      const tjHex = token[6];

      if (actualHex !== undefined) {
        chunks.push(decodeUtf16BeHex(actualHex));
        inActualText = true;
      } else if (fullMatch === "EMC") {
        inActualText = false;
      } else if (yStr !== undefined) {
        const yVal = Number.parseFloat(yStr);
        if (lastY !== null && Math.abs(yVal - lastY) > 7.5) {
          chunks.push("\n");
        }
        lastY = yVal;
      } else if (fontName !== undefined) {
        currentFont = fontName;
      } else if (!inActualText) {
        const cmap = fontCMaps.get(currentFont);
        if (!cmap) continue;
        const hexTokens =
          tjArray !== undefined
            ? Array.from(tjArray.matchAll(/<([0-9A-Fa-f]+)>/g)).map((h) => h[1] ?? "")
            : tjHex !== undefined
              ? [tjHex]
              : [];
        for (const h of hexTokens) {
          for (let i = 0; i + 1 < h.length; i += 2) {
            const byte = Number.parseInt(h.slice(i, i + 2), 16);
            chunks.push(cmap.get(byte) ?? "");
          }
        }
      }
    }

    const pageLines = chunks
      .join("")
      .split(/\r?\n/)
      .map((ln) => ln.trim())
      .filter((ln) => ln.length > 0);
    decodedPages.push(pageLines.join("\n"));
  }

  const fullText = decodedPages.join("\n");
  const markers = Array.from(fullText.matchAll(/॥\s*(\d+)\.(\d+)\s*॥/g));
  if (markers.length !== expectedIds.length) {
    throw new Error(
      `Bhagavan Das PDF: expected ${expectedIds.length} verse markers, found ${markers.length}`
    );
  }

  const result: Record<string, string> = {};
  for (let idx = 0; idx < markers.length; idx++) {
    const marker = markers[idx];
    if (!marker || marker.index === undefined) continue;
    const vid = `${marker[1] ?? ""}.${marker[2] ?? ""}`;
    const expectedId = expectedIds[idx];
    if (vid !== expectedId) {
      throw new Error(
        `Bhagavan Das PDF: sequence mismatch at index ${idx}: found ${vid}, expected ${expectedId}`
      );
    }

    const segStart = marker.index + marker[0].length;
    const nextMarker = markers[idx + 1];
    const segEnd = nextMarker && nextMarker.index !== undefined ? nextMarker.index : fullText.length;
    const segment = fullText.slice(segStart, segEnd);

    const kept: string[] = [];
    for (const ln of segment.split(/\r?\n/)) {
      if (/^\[p\.\s*\d+\]?$/.test(ln)) continue;
      if (/^\[\d+\]/.test(ln)) continue;
      if (COLOPHON_RE.test(ln)) break;
      kept.push(ln);
    }

    // Remove trailing pure-Devanagari lines belonging to the next verse's shloka/speaker line.
    while (kept.length > 0 && !/[A-Za-z]/.test(kept[kept.length - 1] ?? "")) {
      kept.pop();
    }

    const firstDevIdx = kept.findIndex((ln) => /[\u0900-\u097F]/.test(ln));
    if (firstDevIdx === -1) {
      throw new Error(`Bhagavan Das PDF: missing word-for-word Devanagari gloss for ${vid}`);
    }

    const glossLines = kept.slice(firstDevIdx);
    const firstLine = glossLines[0] ?? "";
    const parenRefMatch = /\(\s*\d+\s*[.,]\s*\d+\s*\)\s*/.exec(firstLine);
    if (parenRefMatch && parenRefMatch.index !== undefined) {
      glossLines[0] = firstLine.slice(parenRefMatch.index + parenRefMatch[0].length);
    }

    const gloss = glossLines
      .join(" ")
      .replace(/\[p\.\s*\d*\]?/g, " ")
      .replace(/\[\d+\]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (
      gloss.length < 15 ||
      !/[\u0900-\u097F]/.test(gloss) ||
      !/[A-Za-z]/.test(gloss) ||
      /\[p\.|DISCOURSE|इति\s+श्रीमद्|Thus\s+in\s+the\s+glorious/.test(gloss)
    ) {
      throw new Error(`Bhagavan Das PDF: invalid word-for-word gloss for ${vid}: "${gloss.slice(0, 80)}"`);
    }

    result[vid] = gloss;
  }

  return result;
}
