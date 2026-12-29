import { TODAY_POOL_BY_ID } from "./gita-catalog.ts";
import type { GitaVerse } from "./types.ts";

interface VerseCache {
  all: readonly GitaVerse[];
  byId: Map<string, GitaVerse>;
  byChapter: Map<number, GitaVerse[]>;
}

let cachePromise: Promise<VerseCache> | null = null;
let resolvedCache: VerseCache | null = null;

function loadCache(): Promise<VerseCache> {
  if (cachePromise !== null) {
    return cachePromise;
  }
  cachePromise = fetch("/data/gita.json")
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Could not load local Gita data (HTTP ${res.status})`);
      }
      return res.json() as Promise<GitaVerse[]>;
    })
    .then((list) => {
      const byId = new Map<string, GitaVerse>();
      const byChapter = new Map<number, GitaVerse[]>();
      for (const v of list) {
        byId.set(v.id, v);
        const chList = byChapter.get(v.chapter);
        if (chList) {
          chList.push(v);
        } else {
          byChapter.set(v.chapter, [v]);
        }
      }
      const next: VerseCache = { all: list, byId, byChapter };
      resolvedCache = next;
      return next;
    })
    .catch((err: unknown) => {
      cachePromise = null;
      throw err;
    });
  return cachePromise;
}

export function getBundledVerseSync(id: string): GitaVerse | undefined {
  return resolvedCache?.byId.get(id) ?? TODAY_POOL_BY_ID.get(id);
}

export async function loadAllVerses(): Promise<readonly GitaVerse[]> {
  const c = await loadCache();
  return c.all;
}

export async function loadChapterVerses(chapter: number): Promise<readonly GitaVerse[]> {
  const c = await loadCache();
  return c.byChapter.get(chapter) ?? [];
}

export async function loadVerseById(id: string): Promise<GitaVerse | undefined> {
  const sync = getBundledVerseSync(id);
  if (sync !== undefined) {
    return sync;
  }
  const c = await loadCache();
  return c.byId.get(id);
}

let wfwPromise: Promise<Record<string, string>> | null = null;

export function loadWordForWordMap(): Promise<Record<string, string>> {
  if (wfwPromise !== null) {
    return wfwPromise;
  }
  wfwPromise = fetch("/data/word-for-word.json")
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Could not load local word-for-word data (HTTP ${res.status})`);
      }
      return res.json() as Promise<Record<string, string>>;
    })
    .catch((err: unknown) => {
      wfwPromise = null;
      throw err;
    });
  return wfwPromise;
}

export async function loadWordForWordById(id: string): Promise<string | null> {
  const map = await loadWordForWordMap();
  return map[id] ?? null;
}

let concernsPromise: Promise<readonly import("./sandesh.ts").SandeshConcern[]> | null = null;

export function loadConcerns(): Promise<readonly import("./sandesh.ts").SandeshConcern[]> {
  if (concernsPromise !== null) {
    return concernsPromise;
  }
  concernsPromise = fetch("/data/sandesh-concerns.json")
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Could not load local concerns data (HTTP ${res.status})`);
      }
      return res.json() as Promise<readonly import("./sandesh.ts").SandeshConcern[]>;
    })
    .catch((err: unknown) => {
      concernsPromise = null;
      throw err;
    });
  return concernsPromise;
}
