import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { Platform } from "react-native";
import { deviceKeyValueStore } from "./async-store";
import { getPendingDays } from "./daily";
import {
  getNotificationPermissionStatus,
  syncDailyNotifications,
  type NotificationPermissionState,
} from "./notifications";
import {
  clearAppState,
  createDefaultAppState,
  importAppStateJson,
  loadAppState,
  saveAppState,
} from "./storage";
import { ThemePreferenceContext } from "./theme";
import type { AppStateV1, DailyLogEntry, UserSettings } from "./types";

interface NightlyReportInput {
  dateKey: string;
  attributeKey: string;
  verseId: string;
  orderCarriedOut: boolean;
  studiedToday: string;
  wrongToday: string;
  submittedAt: string;
}

interface AppStateContextValue {
  state: AppStateV1;
  recoveredFromCorruption: boolean;
  notificationStatus: NotificationPermissionState;
  dismissCorruptionNotice: () => void;
  setOrderCarriedOut: (
    dateKey: string,
    attributeKey: string,
    verseId: string,
    carriedOut: boolean
  ) => void;
  submitNightlyReport: (input: NightlyReportInput) => void;
  setActiveDecision: (text: string, deadlineDateKey: string, createdDateKey: string) => void;
  completeActiveDecision: (decidedDateKey: string) => void;
  clearActiveDecision: () => void;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  toggleBookmark: (verseId: string) => void;
  markVerseRead: (verseId: string) => void;
  startPlan: (planId: string) => void;
  dismissHomeBanner: () => void;
  setLastReadVerseId: (verseId: string) => void;
  replaceStateFromImport: (rawJson: string) => void;
  resetAllData: () => Promise<void>;
}

const DEFAULT_STATE = createDefaultAppState();

const AppStateContext = createContext<AppStateContextValue | null>(null);

function makeEmptyDaily(dateKey: string, attributeKey: string, verseId: string): DailyLogEntry {
  return {
    dateKey,
    attributeKey,
    verseId,
    orderCarriedOut: null,
    studiedToday: "",
    wrongToday: "",
    reportSubmittedAt: null,
  };
}

export function AppStateProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<AppStateV1>(DEFAULT_STATE);
  const [recoveredFromCorruption, setRecoveredFromCorruption] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState<NotificationPermissionState>(
    Platform.OS === "web" ? "unsupported" : "undetermined"
  );
  const stateRef = useRef<AppStateV1>(DEFAULT_STATE);

  useEffect(() => {
    let active = true;
    const hydrate = (): void => {
      void loadAppState(deviceKeyValueStore).then((res) => {
        if (!active) return;
        if (!res.hadStoredData && !res.recoveredFromCorruption) {
          return;
        }
        stateRef.current = res.state;
        setState(res.state);
        if (res.recoveredFromCorruption) {
          setRecoveredFromCorruption(true);
        }
      });
    };
    let timerId: number | undefined;
    if (Platform.OS === "web" && typeof window !== "undefined") {
      timerId = window.setTimeout(hydrate, 0);
    } else {
      hydrate();
    }
    if (Platform.OS !== "web") {
      void getNotificationPermissionStatus()
        .then((status) => {
          if (active) setNotificationStatus(status);
        })
        .catch(() => {
          // Leave default status if native permission API is unavailable.
        });
    }
    return () => {
      active = false;
      if (timerId !== undefined && typeof window !== "undefined") {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") {
      return;
    }
    const pref = state.settings.themePreference;
    if (pref === "system") {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = pref;
    }
    const resolvedLight =
      pref === "light" ||
      (pref === "system" &&
        typeof window !== "undefined" &&
        Boolean(window.matchMedia?.("(prefers-color-scheme: light)").matches));
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", resolvedLight ? "#F6F4EE" : "#030508");
  }, [state.settings.themePreference]);

  const commit = useCallback((next: AppStateV1): void => {
    stateRef.current = next;
    setState(next);
    void saveAppState(next, deviceKeyValueStore).catch(() => {
      // Keep UI functional even if persistence quota is full.
    });
  }, []);

  const dismissCorruptionNotice = useCallback((): void => {
    setRecoveredFromCorruption(false);
  }, []);

  const setOrderCarriedOut = useCallback(
    (dateKey: string, attributeKey: string, verseId: string, carriedOut: boolean): void => {
      const prev = stateRef.current;
      const existing = prev.daily[dateKey] ?? makeEmptyDaily(dateKey, attributeKey, verseId);
      commit({
        ...prev,
        daily: {
          ...prev.daily,
          [dateKey]: {
            ...existing,
            dateKey,
            attributeKey: existing.attributeKey || attributeKey,
            verseId: existing.verseId || verseId,
            orderCarriedOut: carriedOut,
          },
        },
      });
    },
    [commit]
  );

  const submitNightlyReport = useCallback(
    (input: NightlyReportInput): void => {
      const prev = stateRef.current;
      const existing =
        prev.daily[input.dateKey] ?? makeEmptyDaily(input.dateKey, input.attributeKey, input.verseId);
      commit({
        ...prev,
        daily: {
          ...prev.daily,
          [input.dateKey]: {
            ...existing,
            dateKey: input.dateKey,
            attributeKey: existing.attributeKey || input.attributeKey,
            verseId: existing.verseId || input.verseId,
            orderCarriedOut: input.orderCarriedOut,
            studiedToday: input.studiedToday.trim(),
            wrongToday: input.wrongToday.trim(),
            reportSubmittedAt: input.submittedAt,
          },
        },
      });
    },
    [commit]
  );

  const setActiveDecision = useCallback(
    (text: string, deadlineDateKey: string, createdDateKey: string): void => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const prev = stateRef.current;
      commit({
        ...prev,
        activeDecision: {
          id: `dec-${Date.now()}`,
          text: trimmed,
          deadlineDateKey,
          createdDateKey,
        },
      });
    },
    [commit]
  );

  const completeActiveDecision = useCallback(
    (decidedDateKey: string): void => {
      const prev = stateRef.current;
      const active = prev.activeDecision;
      if (!active) return;
      const pendingDays = getPendingDays(active.createdDateKey, decidedDateKey);
      commit({
        ...prev,
        activeDecision: null,
        decisionsLog: [
          {
            ...active,
            decidedDateKey,
            pendingDays,
          },
          ...prev.decisionsLog,
        ],
      });
    },
    [commit]
  );

  const clearActiveDecision = useCallback((): void => {
    const prev = stateRef.current;
    if (!prev.activeDecision) return;
    commit({
      ...prev,
      activeDecision: null,
    });
  }, [commit]);

  const updateSettings = useCallback(
    async (patch: Partial<UserSettings>): Promise<void> => {
      const prev = stateRef.current;
      const nextSettings: UserSettings = { ...prev.settings, ...patch };
      commit({
        ...prev,
        settings: nextSettings,
      });
      if (
        patch.notificationsEnabled !== undefined ||
        patch.reveilleTime !== undefined ||
        patch.reportTime !== undefined
      ) {
        const res = await syncDailyNotifications(nextSettings);
        setNotificationStatus(res.status);
      }
    },
    [commit]
  );

  const toggleBookmark = useCallback(
    (verseId: string): void => {
      const prev = stateRef.current;
      const exists = prev.bookmarks.includes(verseId);
      const nextBookmarks = exists
        ? prev.bookmarks.filter((id) => id !== verseId)
        : [verseId, ...prev.bookmarks];
      commit({
        ...prev,
        bookmarks: nextBookmarks,
      });
    },
    [commit]
  );

  const markVerseRead = useCallback(
    (verseId: string): void => {
      const prev = stateRef.current;
      if (prev.readVerses.includes(verseId)) return;
      commit({
        ...prev,
        readVerses: [...prev.readVerses, verseId],
      });
    },
    [commit]
  );

  const startPlan = useCallback(
    (planId: string): void => {
      const prev = stateRef.current;
      if (prev.activePlanIds.includes(planId)) return;
      commit({
        ...prev,
        activePlanIds: [...prev.activePlanIds, planId],
      });
    },
    [commit]
  );

  const dismissHomeBanner = useCallback((): void => {
    const prev = stateRef.current;
    if (prev.dismissedHomeBanner) return;
    commit({
      ...prev,
      dismissedHomeBanner: true,
    });
  }, [commit]);

  const setLastReadVerseId = useCallback(
    (verseId: string): void => {
      const prev = stateRef.current;
      if (prev.lastReadVerseId === verseId) return;
      commit({
        ...prev,
        lastReadVerseId: verseId,
      });
    },
    [commit]
  );

  const replaceStateFromImport = useCallback(
    (rawJson: string): void => {
      const imported = importAppStateJson(rawJson);
      commit(imported);
    },
    [commit]
  );

  const resetAllData = useCallback(async (): Promise<void> => {
    const fresh = await clearAppState(deviceKeyValueStore);
    stateRef.current = fresh;
    setState(fresh);
    setRecoveredFromCorruption(false);
    await syncDailyNotifications(fresh.settings);
  }, []);

  const value = useMemo<AppStateContextValue>(
    () => ({
      state,
      recoveredFromCorruption,
      notificationStatus,
      dismissCorruptionNotice,
      setOrderCarriedOut,
      submitNightlyReport,
      setActiveDecision,
      completeActiveDecision,
      clearActiveDecision,
      updateSettings,
      toggleBookmark,
      markVerseRead,
      startPlan,
      dismissHomeBanner,
      setLastReadVerseId,
      replaceStateFromImport,
      resetAllData,
    }),
    [
      state,
      recoveredFromCorruption,
      notificationStatus,
      dismissCorruptionNotice,
      setOrderCarriedOut,
      submitNightlyReport,
      setActiveDecision,
      completeActiveDecision,
      clearActiveDecision,
      updateSettings,
      toggleBookmark,
      markVerseRead,
      startPlan,
      dismissHomeBanner,
      setLastReadVerseId,
      replaceStateFromImport,
      resetAllData,
    ]
  );

  return (
    <AppStateContext.Provider value={value}>
      <ThemePreferenceContext.Provider value={state.settings.themePreference}>
        {children}
      </ThemePreferenceContext.Provider>
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (ctx === null) {
    throw new Error("useAppState must be used within AppStateProvider");
  }
  return ctx;
}
