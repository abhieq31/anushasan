import attributesJson from "../data/attributes.json";
import todayPoolJson from "../data/today-pool.json";
import type { AttributeDefinition, GitaVerse } from "./types.ts";

export const ATTRIBUTES: readonly AttributeDefinition[] = attributesJson as readonly AttributeDefinition[];
export const TODAY_POOL: readonly GitaVerse[] = todayPoolJson as readonly GitaVerse[];

export const TODAY_POOL_BY_ID: ReadonlyMap<string, GitaVerse> = new Map<string, GitaVerse>(
  TODAY_POOL.map((v) => [v.id, v])
);
