import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";

const DIST_DIR = path.join(process.cwd(), "dist");

const portArgIdx = process.argv.indexOf("--port");
const PORT =
  portArgIdx !== -1 && process.argv[portArgIdx + 1]
    ? Number.parseInt(process.argv[portArgIdx + 1] ?? "4173", 10)
    : 4173;

const MIME_TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

const COMPRESSIBLE = new Set([".html", ".js", ".mjs", ".css", ".json", ".svg", ".ttf"]);

function resolveTarget(urlPath: string): string | null {
  const clean = urlPath.split("?")[0] ?? "/";
  const decoded = decodeURIComponent(clean);
  if (decoded.includes("\0")) return null;

  const candidate = path.resolve(DIST_DIR, `.${decoded}`);
  if (!candidate.startsWith(DIST_DIR)) return null;

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }
  const htmlCandidate = `${candidate}.html`;
  if (fs.existsSync(htmlCandidate) && fs.statSync(htmlCandidate).isFile()) {
    return htmlCandidate;
  }
  const indexInDir = path.join(candidate, "index.html");
  if (fs.existsSync(indexInDir) && fs.statSync(indexInDir).isFile()) {
    return indexInDir;
  }
  const spaFallback = path.join(DIST_DIR, "index.html");
  if (fs.existsSync(spaFallback)) {
    return spaFallback;
  }
  return null;
}

const gzipCache = new Map<string, Buffer>();

const server = http.createServer((req, res) => {
  const reqUrl = req.url ?? "/";
  const filePath = resolveTarget(reqUrl);
  if (!filePath) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const rel = path.relative(DIST_DIR, filePath).split(path.sep).join("/");
  const mime = MIME_TYPES[ext] ?? "application/octet-stream";

  let cacheControl = "public, max-age=3600";
  if (rel === "sw.js" || ext === ".html") {
    cacheControl = "no-cache";
  } else if (
    rel.startsWith("_expo/static/") ||
    rel.startsWith("assets/") ||
    rel.startsWith("fonts/")
  ) {
    cacheControl = "public, max-age=31536000, immutable";
  }

  const acceptEncoding = req.headers["accept-encoding"] ?? "";
  const shouldGzip =
    COMPRESSIBLE.has(ext) &&
    typeof acceptEncoding === "string" &&
    acceptEncoding.includes("gzip");

  if (shouldGzip) {
    let gz = gzipCache.get(filePath);
    if (!gz) {
      gz = zlib.gzipSync(fs.readFileSync(filePath), { level: 9 });
      gzipCache.set(filePath, gz);
    }
    res.writeHead(200, {
      "Content-Type": mime,
      "Content-Encoding": "gzip",
      "Content-Length": String(gz.byteLength),
      "Cache-Control": cacheControl,
      Vary: "Accept-Encoding",
    });
    res.end(gz);
  } else {
    const raw = fs.readFileSync(filePath);
    res.writeHead(200, {
      "Content-Type": mime,
      "Content-Length": String(raw.byteLength),
      "Cache-Control": cacheControl,
    });
    res.end(raw);
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Serving dist at http://127.0.0.1:${PORT}/`);
});
