import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

function crc32(buf: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i] ?? 0;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 1) !== 0 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.byteLength, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function makeIconPng(size: number): Buffer {
  const bg: readonly [number, number, number] = [0xf5, 0xf2, 0xea]; // #F5F2EA
  const olive: readonly [number, number, number] = [0x3d, 0x4f, 0x2f]; // #3D4F2F
  const stride = 1 + size * 3;
  const raw = Buffer.alloc(stride * size);

  const outerPad = Math.round(size * 0.14);
  const border = Math.max(4, Math.round(size * 0.045));
  const barThickness = Math.max(6, Math.round(size * 0.075));
  const innerLeft = Math.round(size * 0.28);
  const innerRight = size - innerLeft;
  const topBarY = Math.round(size * 0.3);
  const midBarY = Math.round(size * 0.5);
  const botBarY = Math.round(size * 0.68);
  const midHalf = Math.round(barThickness / 2);

  for (let y = 0; y < size; y++) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter type None
    for (let x = 0; x < size; x++) {
      const inOuter =
        x >= outerPad && x < size - outerPad && y >= outerPad && y < size - outerPad;
      const inFrame =
        inOuter &&
        (x < outerPad + border ||
          x >= size - outerPad - border ||
          y < outerPad + border ||
          y >= size - outerPad - border);

      // Minimal geometric rule mark (three straight ordered horizontal bars, parade-ground motif).
      const inTopBar =
        x >= innerLeft && x < innerRight && y >= topBarY - midHalf && y < topBarY + midHalf;
      const inMidBar =
        x >= innerLeft &&
        x < Math.round(size * 0.62) &&
        y >= midBarY - midHalf &&
        y < midBarY + midHalf;
      const inBotBar =
        x >= innerLeft && x < innerRight && y >= botBarY - midHalf && y < botBarY + midHalf;

      const color = inFrame || inTopBar || inMidBar || inBotBar ? olive : bg;
      const off = rowStart + 1 + x * 3;
      raw[off] = color[0];
      raw[off + 1] = color[1];
      raw[off + 2] = color[2];
    }
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

const outDir = path.join(process.cwd(), "public", "icons");
fs.mkdirSync(outDir, { recursive: true });
for (const size of [192, 512]) {
  const png = makeIconPng(size);
  const filePath = path.join(outDir, `icon-${size}.png`);
  fs.writeFileSync(filePath, png);
  console.log(`Wrote ${path.relative(process.cwd(), filePath)} (${png.byteLength} bytes)`);
}
