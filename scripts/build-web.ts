import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, "dist");
const DATA_GITA = path.join(ROOT, "data", "gita.json");
const DIST_GITA = path.join(DIST_DIR, "data", "gita.json");
const INITIAL_JS_BUDGET_BYTES = 250 * 1024;

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walk(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function sha256(buf: Uint8Array): string {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

// 1. Clean & export static web build via Expo
fs.rmSync(DIST_DIR, { recursive: true, force: true });
execFileSync("npx", ["expo", "export", "--platform", "web", "--output-dir", "dist"], {
  cwd: ROOT,
  stdio: "inherit",
});

// 2. Ensure dist/data/gita.json and dist/data/word-for-word.json match data/* byte-for-byte
const DATA_WFW = path.join(ROOT, "data", "word-for-word.json");
const DIST_WFW = path.join(DIST_DIR, "data", "word-for-word.json");
fs.mkdirSync(path.dirname(DIST_GITA), { recursive: true });
const srcGita = fs.readFileSync(DATA_GITA);
if (!fs.existsSync(DIST_GITA) || Buffer.compare(srcGita, fs.readFileSync(DIST_GITA)) !== 0) {
  fs.writeFileSync(DIST_GITA, srcGita);
}
const srcWfw = fs.readFileSync(DATA_WFW);
if (!fs.existsSync(DIST_WFW) || Buffer.compare(srcWfw, fs.readFileSync(DIST_WFW)) !== 0) {
  fs.writeFileSync(DIST_WFW, srcWfw);
}
const DATA_CONCERNS = path.join(ROOT, "data", "sandesh-concerns.json");
const DIST_CONCERNS = path.join(DIST_DIR, "data", "sandesh-concerns.json");
const srcConcerns = fs.readFileSync(DATA_CONCERNS);
if (!fs.existsSync(DIST_CONCERNS) || Buffer.compare(srcConcerns, fs.readFileSync(DIST_CONCERNS)) !== 0) {
  fs.writeFileSync(DIST_CONCERNS, srcConcerns);
}

// 2b. Copy approved web fonts to dist/fonts/ for native CSS @font-face loading (no expo-font runtime on web)
const FONT_COPIES: readonly { src: string; dest: string }[] = [
  {
    src: "node_modules/@expo-google-fonts/newsreader/400Regular/Newsreader_400Regular.ttf",
    dest: "fonts/Newsreader_400Regular.ttf",
  },
  {
    src: "node_modules/@expo-google-fonts/newsreader/400Regular_Italic/Newsreader_400Regular_Italic.ttf",
    dest: "fonts/Newsreader_400Regular_Italic.ttf",
  },
  {
    src: "node_modules/@expo-google-fonts/ibm-plex-mono/400Regular/IBMPlexMono_400Regular.ttf",
    dest: "fonts/IBMPlexMono_400Regular.ttf",
  },
];
for (const entry of FONT_COPIES) {
  const srcPath = path.join(ROOT, entry.src);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing font asset: ${entry.src}`);
  }
  const destPath = path.join(DIST_DIR, entry.dest);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.copyFileSync(srcPath, destPath);
}

// 2c. Copy Sandesh lazy assets (NOT precached in sw.js so initial load stays fast)
const SRC_EMB = path.join(ROOT, "public", "data", "sandesh-embeddings.i8");
if (fs.existsSync(SRC_EMB)) {
  const destEmb = path.join(DIST_DIR, "data", "sandesh-embeddings.i8");
  fs.mkdirSync(path.dirname(destEmb), { recursive: true });
  fs.copyFileSync(SRC_EMB, destEmb);
}
const VENDOR_DEST = path.join(DIST_DIR, "vendor", "transformers");
fs.mkdirSync(VENDOR_DEST, { recursive: true });
const VENDOR_COPIES: readonly string[] = [
  "node_modules/@huggingface/transformers/dist/transformers.web.min.js",
  "node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.mjs",
  "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.jsep.wasm",
  "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs",
  "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm",
];
for (const srcRel of VENDOR_COPIES) {
  const srcPath = path.join(ROOT, srcRel);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing Sandesh vendor asset: ${srcRel}`);
  }
  fs.copyFileSync(srcPath, path.join(VENDOR_DEST, path.basename(srcRel)));
}

// 3. Build deterministic precache manifest & Service Worker
const allFiles = walk(DIST_DIR).sort();
const precacheUrls = new Set<string>(["/"]);
const hashParts: string[] = [];

for (const full of allFiles) {
  const rel = path.relative(DIST_DIR, full).split(path.sep).join("/");
  if (
    rel === "sw.js" ||
    rel === "sandesh-worker.mjs" ||
    rel.startsWith("vendor/") ||
    rel.startsWith("models/") ||
    rel === "data/sandesh-embeddings.i8" ||
    rel.endsWith(".map") ||
    rel === "_expo/.routes.json"
  ) {
    continue;
  }
  const url = `/${rel}`;
  const isPrecached =
    rel.endsWith(".html") ||
    rel === "manifest.json" ||
    rel === "data/gita.json" ||
    rel === "data/word-for-word.json" ||
    rel === "data/sandesh-concerns.json" ||
    rel.endsWith(".js") ||
    rel.endsWith(".css") ||
    rel.endsWith(".ttf") ||
    rel.endsWith(".woff2") ||
    rel.startsWith("icons/");
  if (!isPrecached) {
    continue;
  }
  precacheUrls.add(url);
  hashParts.push(`${rel}:${sha256(fs.readFileSync(full))}`);
}

const cacheVersion = sha256(Buffer.from(hashParts.sort().join("\n"))).slice(0, 12);
const sortedUrls = [...precacheUrls].sort();

const swCode = `/* Generated deterministically by scripts/build-web.ts */
const CACHE_NAME = "anushasan-${cacheVersion}";
const PRECACHE_URLS = ${JSON.stringify(sortedUrls, null, 2)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") {
    return;
  }
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) {
        return cached;
      }
      if (req.mode === "navigate") {
        return caches.match("/index.html").then((shell) => shell || fetch(req));
      }
      return fetch(req).then((response) => {
        if (response.ok && response.type === "basic") {
          const copy = response.clone();
          void caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return response;
      });
    })
  );
});
`;

fs.writeFileSync(path.join(DIST_DIR, "sw.js"), swCode, "utf8");
console.log(`Generated dist/sw.js (cache=anushasan-${cacheVersion}, precached=${sortedUrls.length} files)`);

// 4. Measure initial JS loaded by dist/index.html & enforce <= 250 KB gzipped budget
const indexHtml = fs.readFileSync(path.join(DIST_DIR, "index.html"), "utf8");
const scriptSrcs = Array.from(indexHtml.matchAll(/<script[^>]+src="([^"]+)"/g)).map(
  (m) => m[1] ?? ""
);
if (scriptSrcs.length === 0) {
  throw new Error("No <script src=...> tags found in dist/index.html");
}

let totalRaw = 0;
let totalGzip = 0;
console.log("Initial JS loaded by / (dist/index.html):");
for (const src of scriptSrcs) {
  const rel = src.replace(/^\//, "");
  const full = path.join(DIST_DIR, rel);
  if (!fs.existsSync(full)) {
    throw new Error(`Script referenced by index.html not found: ${rel}`);
  }
  const bytes = fs.readFileSync(full);
  const gz = zlib.gzipSync(bytes, { level: 9 }).byteLength;
  totalRaw += bytes.byteLength;
  totalGzip += gz;
  console.log(
    `  ${rel} — raw=${(bytes.byteLength / 1024).toFixed(2)} KB, gzip=${(gz / 1024).toFixed(2)} KB`
  );
}

console.log(
  `TOTAL initial JS: raw=${(totalRaw / 1024).toFixed(2)} KB, gzip=${(totalGzip / 1024).toFixed(2)} KB (budget: ${(INITIAL_JS_BUDGET_BYTES / 1024).toFixed(0)} KB gzipped)`
);

const todayPoolPath = path.join(ROOT, "data", "today-pool.json");
if (fs.existsSync(todayPoolPath)) {
  const tp = fs.readFileSync(todayPoolPath);
  console.log(
    `data/today-pool.json (inlined): raw=${(tp.byteLength / 1024).toFixed(2)} KB, gzip=${(zlib.gzipSync(tp, { level: 9 }).byteLength / 1024).toFixed(2)} KB`
  );
}
console.log(
  `dist/data/gita.json (lazy/precached): raw=${(srcGita.byteLength / 1024).toFixed(2)} KB, gzip=${(zlib.gzipSync(srcGita, { level: 9 }).byteLength / 1024).toFixed(2)} KB`
);

if (totalGzip > INITIAL_JS_BUDGET_BYTES) {
  console.error(
    `BUDGET EXCEEDED: initial JS gzipped is ${(totalGzip / 1024).toFixed(2)} KB > 250.00 KB`
  );
  process.exit(1);
}
console.log("Initial JS budget check PASSED.");
