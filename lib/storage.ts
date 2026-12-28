import type {
  AppStateV1,
  CompletedDecision,
  DailyLogEntry,
  FontScale,
  PendingDecision,
  ThemePreference,
  UserSettings,
} from "./types.ts";

export const STORAGE_KEY = "anushasan.state.v1";

export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export class StorageCorruptionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StorageCorruptionError";
  }
}

export interface LoadAppStateResult {
  state: AppStateV1;
  recoveredFromCorruption: boolean;
  hadStoredData: boolean;
}

export interface RecordCounts {
  daysReported: number;
  ordersCarriedOut: number;
  decisionsMade: number;
}

const MILITARY_TIME_RE = /^(?:[01]\d|2[0-3])[0-5]\d$/;
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidMilitaryTime(hhmm: string): boolean {
  return MILITARY_TIME_RE.test(hhmm);
}

export function isValidDateKey(dateKey: string): boolean {
  if (!DATE_KEY_RE.test(dateKey)) return false;
  const year = Number(dateKey.slice(0, 4));
  const month = Number(dateKey.slice(5, 7));
  const day = Number(dateKey.slice(8, 10));
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() + 1 === month &&
    check.getUTCDate() === day
  );
}

export function createDefaultSettings(): UserSettings {
  return {
    reveilleTime: "0630",
    reportTime: "2100",
    fontScale: "md",
    showSanskrit: false,
    showTransliteration: false,
    themePreference: "dark",
    notificationsEnabled: false,
  };
}

export function createDefaultAppState(): AppStateV1 {
  return {
    schemaVersion: 1,
    daily: {},
    activeDecision: null,
    decisionsLog: [],
    bookmarks: [],
    readVerses: [],
    activePlanIds: [],
    dismissedHomeBanner: false,
    lastReadVerseId: null,
    settings: createDefaultSettings(),
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeFontScale(value: unknown): FontScale {
  if (value === "sm" || value === "md" || value === "lg") {
    return value;
  }
  return "md";
}

function normalizeThemePreference(value: unknown): ThemePreference {
  if (value === "system" || value === "light" || value === "dark") {
    return value;
  }
  return "system";
}

function normalizeSettings(raw: unknown): UserSettings {
  const defaults = createDefaultSettings();
  if (!isPlainObject(raw)) {
    return defaults;
  }
  return {
    reveilleTime:
      typeof raw.reveilleTime === "string" && isValidMilitaryTime(raw.reveilleTime)
        ? raw.reveilleTime
        : defaults.reveilleTime,
    reportTime:
      typeof raw.reportTime === "string" && isValidMilitaryTime(raw.reportTime)
        ? raw.reportTime
        : defaults.reportTime,
    fontScale: normalizeFontScale(raw.fontScale),
    showSanskrit: typeof raw.showSanskrit === "boolean" ? raw.showSanskrit : defaults.showSanskrit,
    showTransliteration:
      typeof raw.showTransliteration === "boolean"
        ? raw.showTransliteration
        : defaults.showTransliteration,
    themePreference: normalizeThemePreference(raw.themePreference),
    notificationsEnabled:
      typeof raw.notificationsEnabled === "boolean"
        ? raw.notificationsEnabled
        : defaults.notificationsEnabled,
  };
}

function normalizeDailyEntry(key: string, raw: unknown): DailyLogEntry {
  if (!isPlainObject(raw)) {
    throw new StorageCorruptionError(`Invalid daily entry for "${key}"`);
  }
  const dateKey =
    typeof raw.dateKey === "string" && isValidDateKey(raw.dateKey) ? raw.dateKey : key;
  if (!isValidDateKey(dateKey)) {
    throw new StorageCorruptionError(`Invalid dateKey in daily entry "${key}"`);
  }
  const orderVal = raw.orderCarriedOut;
  const orderCarriedOut =
    typeof orderVal === "boolean" ? orderVal : orderVal === null || orderVal === undefined ? null : null;

  return {
    dateKey,
    attributeKey: typeof raw.attributeKey === "string" ? raw.attributeKey : "",
    verseId: typeof raw.verseId === "string" ? raw.verseId : "",
    orderCarriedOut,
    studiedToday: typeof raw.studiedToday === "string" ? raw.studiedToday : "",
    wrongToday: typeof raw.wrongToday === "string" ? raw.wrongToday : "",
    reportSubmittedAt: typeof raw.reportSubmittedAt === "string" ? raw.reportSubmittedAt : null,
  };
}

function normalizePendingDecision(raw: unknown): PendingDecision | null {
  if (raw === null || raw === undefined) return null;
  if (!isPlainObject(raw)) {
    throw new StorageCorruptionError("Invalid activeDecision object");
  }
  if (
    typeof raw.id !== "string" ||
    typeof raw.text !== "string" ||
    typeof raw.deadlineDateKey !== "string" ||
    typeof raw.createdDateKey !== "string" ||
    !isValidDateKey(raw.deadlineDateKey) ||
    !isValidDateKey(raw.createdDateKey)
  ) {
    throw new StorageCorruptionError("Malformed activeDecision fields");
  }
  return {
    id: raw.id,
    text: raw.text,
    deadlineDateKey: raw.deadlineDateKey,
    createdDateKey: raw.createdDateKey,
  };
}

function normalizeCompletedDecision(raw: unknown): CompletedDecision {
  if (!isPlainObject(raw)) {
    throw new StorageCorruptionError("Invalid decisionsLog entry");
  }
  if (
    typeof raw.id !== "string" ||
    typeof raw.text !== "string" ||
    typeof raw.deadlineDateKey !== "string" ||
    typeof raw.createdDateKey !== "string" ||
    typeof raw.decidedDateKey !== "string" ||
    typeof raw.pendingDays !== "number" ||
    !Number.isFinite(raw.pendingDays) ||
    raw.pendingDays < 0 ||
    !isValidDateKey(raw.deadlineDateKey) ||
    !isValidDateKey(raw.createdDateKey) ||
    !isValidDateKey(raw.decidedDateKey)
  ) {
    throw new StorageCorruptionError("Malformed decisionsLog fields");
  }
  return {
    id: raw.id,
    text: raw.text,
    deadlineDateKey: raw.deadlineDateKey,
    createdDateKey: raw.createdDateKey,
    decidedDateKey: raw.decidedDateKey,
    pendingDays: Math.floor(raw.pendingDays),
  };
}

/**
 * Migrate v0/unversioned or v1 stored state into canonical AppStateV1.
 * Throws StorageCorruptionError for non-objects, unsupported versions, or invalid shapes.
 */
export function migrateAppState(input: unknown): AppStateV1 {
  if (!isPlainObject(input)) {
    throw new StorageCorruptionError("Stored state must be a JSON object");
  }

  const version = input.schemaVersion;
  if (version !== undefined && version !== 0 && version !== 1) {
    throw new StorageCorruptionError(`Unsupported schemaVersion: ${String(version)}`);
  }

  const rawDailySource =
    input.daily !== undefined ? input.daily : version !== 1 ? input.records : undefined;
  let daily: Record<string, DailyLogEntry> = {};
  if (rawDailySource !== undefined) {
    if (!isPlainObject(rawDailySource)) {
      throw new StorageCorruptionError("daily must be a JSON object");
    }
    daily = {};
    for (const [k, v] of Object.entries(rawDailySource)) {
      const normalized = normalizeDailyEntry(k, v);
      daily[normalized.dateKey] = normalized;
    }
  }

  const rawDecisions = input.decisionsLog;
  let decisionsLog: CompletedDecision[] = [];
  if (rawDecisions !== undefined) {
    if (!Array.isArray(rawDecisions)) {
      throw new StorageCorruptionError("decisionsLog must be an array");
    }
    decisionsLog = rawDecisions.map(normalizeCompletedDecision);
  }

  const activeDecision = normalizePendingDecision(input.activeDecision);

  const bookmarksSet = new Set<string>();
  if (input.bookmarks !== undefined) {
    if (!Array.isArray(input.bookmarks)) {
      throw new StorageCorruptionError("bookmarks must be an array");
    }
    for (const item of input.bookmarks) {
      if (typeof item === "string" && item.trim().length > 0) {
        bookmarksSet.add(item);
      }
    }
  }

  const readVersesSet = new Set<string>();
  if (input.readVerses !== undefined) {
    if (!Array.isArray(input.readVerses)) {
      throw new StorageCorruptionError("readVerses must be an array");
    }
    for (const item of input.readVerses) {
      if (typeof item === "string" && item.trim().length > 0) {
        readVersesSet.add(item);
      }
    }
  }

  const activePlanIdsSet = new Set<string>();
  if (input.activePlanIds !== undefined) {
    if (!Array.isArray(input.activePlanIds)) {
      throw new StorageCorruptionError("activePlanIds must be an array");
    }
    for (const item of input.activePlanIds) {
      if (typeof item === "string" && item.trim().length > 0) {
        activePlanIdsSet.add(item);
      }
    }
  }

  const dismissedHomeBanner =
    typeof input.dismissedHomeBanner === "boolean" ? input.dismissedHomeBanner : false;

  const lastReadVerseId =
    typeof input.lastReadVerseId === "string" && input.lastReadVerseId.trim().length > 0
      ? input.lastReadVerseId
      : null;

  return {
    schemaVersion: 1,
    daily,
    activeDecision,
    decisionsLog,
    bookmarks: [...bookmarksSet],
    readVerses: [...readVersesSet],
    activePlanIds: [...activePlanIdsSet],
    dismissedHomeBanner,
    lastReadVerseId,
    settings: normalizeSettings(input.settings),
  };
}

export async function loadAppState(store: KeyValueStore): Promise<LoadAppStateResult> {
  let raw: string | null;
  try {
    raw = await store.getItem(STORAGE_KEY);
  } catch {
    return {
      state: createDefaultAppState(),
      recoveredFromCorruption: true,
      hadStoredData: false,
    };
  }

  if (raw === null) {
    return {
      state: createDefaultAppState(),
      recoveredFromCorruption: false,
      hadStoredData: false,
    };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    const state = migrateAppState(parsed);
    return { state, recoveredFromCorruption: false, hadStoredData: true };
  } catch {
    const fresh = createDefaultAppState();
    try {
      await store.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore write error during recovery; verses still render offline.
    }
    return { state: fresh, recoveredFromCorruption: true, hadStoredData: true };
  }
}

export async function saveAppState(state: AppStateV1, store: KeyValueStore): Promise<void> {
  await store.setItem(STORAGE_KEY, JSON.stringify(state));
}

export async function clearAppState(store: KeyValueStore): Promise<AppStateV1> {
  await store.removeItem(STORAGE_KEY);
  return createDefaultAppState();
}

export function exportAppStateJson(
  state: AppStateV1,
  exportedAt: string = new Date().toISOString()
): string {
  return `${JSON.stringify(
    {
      format: "anushasan-record",
      schemaVersion: 1,
      exportedAt,
      state,
    },
    null,
    2
  )}\n`;
}

export function importAppStateJson(rawJson: string): AppStateV1 {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error("Invalid JSON file: could not parse backup payload.");
  }

  if (isPlainObject(parsed) && parsed.format === "anushasan-record") {
    return migrateAppState(parsed.state);
  }
  return migrateAppState(parsed);
}

export function computeRecordCounts(state: AppStateV1): RecordCounts {
  let daysReported = 0;
  let ordersCarriedOut = 0;
  for (const entry of Object.values(state.daily)) {
    if (entry.reportSubmittedAt !== null) {
      daysReported += 1;
    }
    if (entry.orderCarriedOut === true) {
      ordersCarriedOut += 1;
    }
  }
  return {
    daysReported,
    ordersCarriedOut,
    decisionsMade: state.decisionsLog.length,
  };
}
