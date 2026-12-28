export interface GitaVerse {
  id: string;
  chapter: number;
  verse: number;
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
