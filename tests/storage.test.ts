import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clearAppState,
  computeRecordCounts,
  createDefaultAppState,
  exportAppStateJson,
  importAppStateJson,
  isValidMilitaryTime,
  loadAppState,
  migrateAppState,
  saveAppState,
  STORAGE_KEY,
  StorageCorruptionError,
  type KeyValueStore,
} from "../lib/storage.ts";
import type { AppStateV1 } from "../lib/types.ts";

function createMemoryStore(initial: Record<string, string> = {}): KeyValueStore & {
  data: Map<string, string>;
} {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    async getItem(key: string) {
      return data.get(key) ?? null;
    },
    async setItem(key: string, value: string) {
      data.set(key, value);
    },
    async removeItem(key: string) {
      data.delete(key);
    },
  };
}

describe("storage v1 — migration, corruption recovery, export/import round-trip", () => {
  it("returns default v1 state when store is empty (dark English-only defaults)", async () => {
    const store = createMemoryStore();
    const res = await loadAppState(store);
    assert.equal(res.hadStoredData, false);
    assert.equal(res.recoveredFromCorruption, false);
    const defaults = createDefaultAppState();
    assert.deepEqual(res.state, defaults);
    assert.equal(defaults.settings.themePreference, "dark");
    assert.equal(defaults.settings.showSanskrit, false);
    assert.equal(defaults.settings.showTransliteration, false);
    assert.deepEqual(defaults.readVerses, []);
    assert.deepEqual(defaults.activePlanIds, []);
    assert.equal(defaults.dismissedHomeBanner, false);
  });

  it("saves and reloads canonical v1 state", async () => {
    const store = createMemoryStore();
    const state = createDefaultAppState();
    state.daily["2026-12-27"] = {
      dateKey: "2026-12-27",
      attributeKey: "decision",
      verseId: "18.63",
      orderCarriedOut: true,
      studiedToday: "Ch 2",
      wrongToday: "Delayed reply",
      reportSubmittedAt: "2026-12-27T15:30:00.000Z",
    };
    state.readVerses = ["1.1", "2.47"];
    state.activePlanIds = ["gita-21-days"];
    state.dismissedHomeBanner = true;
    await saveAppState(state, store);
    const loaded = await loadAppState(store);
    assert.equal(loaded.hadStoredData, true);
    assert.equal(loaded.recoveredFromCorruption, false);
    assert.deepEqual(loaded.state, state);
  });

  it("migrates legacy v0 / unversioned objects and earlier v1 objects missing new fields", () => {
    const migrated = migrateAppState({
      records: {
        "2026-12-20": {
          attributeKey: "loyalty",
          verseId: "9.22",
          orderCarriedOut: false,
          studiedToday: "Sankhya",
        },
      },
      settings: {
        reveilleTime: "0545",
        reportTime: "9999",
        themePreference: "light",
      },
    });
    assert.equal(migrated.schemaVersion, 1);
    assert.equal(migrated.daily["2026-12-20"]?.orderCarriedOut, false);
    assert.equal(migrated.daily["2026-12-20"]?.wrongToday, "");
    assert.equal(migrated.daily["2026-12-20"]?.reportSubmittedAt, null);
    assert.equal(migrated.settings.reveilleTime, "0545");
    assert.equal(migrated.settings.reportTime, "2100");
    assert.equal(migrated.settings.themePreference, "light");
    assert.equal(migrated.settings.fontScale, "md");
    assert.equal(migrated.settings.showSanskrit, false);
    assert.equal(migrated.settings.showTransliteration, false);
    assert.deepEqual(migrated.readVerses, []);
    assert.deepEqual(migrated.activePlanIds, []);
    assert.equal(migrated.dismissedHomeBanner, false);

    const deduped = migrateAppState({
      schemaVersion: 1,
      readVerses: ["2.47", "2.47", "", "4.1"],
      activePlanIds: ["whole-gita", "whole-gita"],
      dismissedHomeBanner: true,
    });
    assert.deepEqual(deduped.readVerses, ["2.47", "4.1"]);
    assert.deepEqual(deduped.activePlanIds, ["whole-gita"]);
    assert.equal(deduped.dismissedHomeBanner, true);
  });

  it("recovers from corrupted JSON and invalid shapes without throwing", async () => {
    const badJsonStore = createMemoryStore({ [STORAGE_KEY]: "{not valid json" });
    const r1 = await loadAppState(badJsonStore);
    assert.equal(r1.recoveredFromCorruption, true);
    assert.deepEqual(r1.state, createDefaultAppState());
    assert.deepEqual(
      JSON.parse(badJsonStore.data.get(STORAGE_KEY) ?? "{}"),
      createDefaultAppState()
    );

    const arrayStore = createMemoryStore({ [STORAGE_KEY]: "[1, 2, 3]" });
    const r2 = await loadAppState(arrayStore);
    assert.equal(r2.recoveredFromCorruption, true);
    assert.deepEqual(r2.state, createDefaultAppState());

    assert.throws(() => migrateAppState({ schemaVersion: 99 }), StorageCorruptionError);
    assert.throws(() => migrateAppState({ schemaVersion: 1, readVerses: "bad" }), StorageCorruptionError);
  });

  it("round-trips export -> clear -> import with zero loss", async () => {
    const store = createMemoryStore();
    const original: AppStateV1 = {
      schemaVersion: 1,
      daily: {
        "2026-12-27": {
          dateKey: "2026-12-27",
          attributeKey: "discipline",
          verseId: "3.8",
          orderCarriedOut: true,
          studiedToday: "Karma Yoga",
          wrongToday: "Late wake-up",
          reportSubmittedAt: "2026-12-27T21:05:00.000Z",
        },
        "2026-12-28": {
          dateKey: "2026-12-28",
          attributeKey: "character",
          verseId: "6.5",
          orderCarriedOut: false,
          studiedToday: "",
          wrongToday: "",
          reportSubmittedAt: null,
        },
      },
      activeDecision: {
        id: "dec-2",
        text: "Finalize release checklist",
        deadlineDateKey: "2026-12-30",
        createdDateKey: "2026-12-27",
      },
      decisionsLog: [
        {
          id: "dec-1",
          text: "Archive old notes",
          deadlineDateKey: "2026-12-26",
          createdDateKey: "2026-12-24",
          decidedDateKey: "2026-12-26",
          pendingDays: 2,
        },
      ],
      bookmarks: ["2.47", "18.63"],
      readVerses: ["1.1", "2.47", "4.1"],
      activePlanIds: ["gita-21-days", "essential-42"],
      dismissedHomeBanner: true,
      lastReadVerseId: "2.48",
      settings: {
        reveilleTime: "0600",
        reportTime: "2130",
        fontScale: "lg",
        showSanskrit: false,
        showTransliteration: false,
        themePreference: "dark",
        notificationsEnabled: true,
      },
    };

    await saveAppState(original, store);
    const exported = exportAppStateJson(original, "2026-12-28T00:00:00.000Z");

    const cleared = await clearAppState(store);
    assert.deepEqual(cleared, createDefaultAppState());
    assert.equal(store.data.get(STORAGE_KEY), undefined);

    const imported = importAppStateJson(exported);
    await saveAppState(imported, store);
    const reloaded = await loadAppState(store);
    assert.equal(reloaded.recoveredFromCorruption, false);
    assert.deepEqual(reloaded.state, original);

    assert.deepEqual(computeRecordCounts(reloaded.state), {
      daysReported: 1,
      ordersCarriedOut: 1,
      decisionsMade: 1,
    });
  });

  it("validates 24-hour military times strictly", () => {
    assert.equal(isValidMilitaryTime("0000"), true);
    assert.equal(isValidMilitaryTime("0630"), true);
    assert.equal(isValidMilitaryTime("2100"), true);
    assert.equal(isValidMilitaryTime("2359"), true);
    assert.equal(isValidMilitaryTime("2400"), false);
    assert.equal(isValidMilitaryTime("1260"), false);
    assert.equal(isValidMilitaryTime("630"), false);
    assert.equal(isValidMilitaryTime("21:00"), false);
  });
});
