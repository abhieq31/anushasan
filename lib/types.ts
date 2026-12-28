export type VerseSpeaker = "Dhritarashtra" | "Sanjaya" | "Arjuna" | "Krishna";

export interface GitaVerse {
  id: string;
  chapter: number;
  verse: number;
  speaker: VerseSpeaker;
  sanskrit: string;
  transliteration_iast: string;
  translation_en: string;
  source: string;
}

export interface ChapterInfo {
  chapter: number;
  verseCount: number;
  titleSanskrit: string;
  titleIast: string;
  titleEn: string;
}

export interface AttributeDefinition {
  key: string;
  title: string;
  one_line: string;
  verses: string[];
  orders: string[];
}

export interface GretilVerse {
  id: string;
  chapter: number;
  verse: number;
  gretil_id: string;
  iast: string;
}

export interface LockedRevision {
  title: string;
  revid: number;
  timestamp: string;
  mw_sha1: string;
  sha256: string;
}

export interface SourcesLock {
  schemaVersion: 1;
  generatedBy: string;
  sanskritWikisource: {
    endpoint: string;
    license: string;
    chapters: (LockedRevision & { chapter: number })[];
  };
  englishBesantWikisource: {
    endpoint: string;
    license: string;
    edition: string;
    discourses: (LockedRevision & { chapter: number; pageStart: number; pageEnd: number })[];
    pages: (LockedRevision & { page: number })[];
  };
  gretilWitness: {
    url: string;
    sha256: string;
    bytes: number;
    note: string;
  };
  bhagavanDas1905: {
    url: string;
    license: string;
    bytes: number;
    sha1: string;
    sha256: string;
    edition: string;
  };
  sandeshModel?: {
    repo: string;
    revision: string;
    license: string;
    runtimePackage: string;
    files: Record<string, string>;
  };
}

export interface CopyData {
  appTitle: string;
  appSubtitle: string;
  notifications: {
    reveilleBody: string;
    reportBody: string;
  };
  headings: {
    orderOfTheDay: string;
    carriedOut: string;
    decisionDrill: string;
    decidedOwnIt: string;
    report: string;
    attributes: string;
    chapters: string;
    saved: string;
    search: string;
    record: string;
    fairReview: string;
    settings: string;
    credits: string;
  };
  reportQuestions: {
    orderCarriedOut: string;
    studiedToday: string;
    wrongToday: string;
  };
  emptyStates: {
    oneLineTodo: string;
    ordersTodo: string;
  };
  reviewQuestions: string[];
}

export interface DailyLogEntry {
  dateKey: string;
  attributeKey: string;
  verseId: string;
  orderCarriedOut: boolean | null;
  studiedToday: string;
  wrongToday: string;
  reportSubmittedAt: string | null;
}

export interface PendingDecision {
  id: string;
  text: string;
  deadlineDateKey: string;
  createdDateKey: string;
}

export interface CompletedDecision {
  id: string;
  text: string;
  deadlineDateKey: string;
  createdDateKey: string;
  decidedDateKey: string;
  pendingDays: number;
}

export type FontScale = "sm" | "md" | "lg";
export type ThemePreference = "system" | "light" | "dark";

export interface UserSettings {
  reveilleTime: string;
  reportTime: string;
  fontScale: FontScale;
  showSanskrit: boolean;
  showTransliteration: boolean;
  themePreference: ThemePreference;
  notificationsEnabled: boolean;
}

export interface AppStateV1 {
  schemaVersion: 1;
  daily: Record<string, DailyLogEntry>;
  activeDecision: PendingDecision | null;
  decisionsLog: CompletedDecision[];
  bookmarks: string[];
  readVerses: string[];
  activePlanIds: string[];
  dismissedHomeBanner: boolean;
  lastReadVerseId: string | null;
  settings: UserSettings;
}
