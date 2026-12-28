export interface ReadingPlan {
  id: string;
  title: string;
  subtitle: string;
  versesPerDay: number;
  verseIds: readonly string[];
}

export interface PlanProgress {
  completedCount: number;
  totalCount: number;
  currentDay: number;
  totalDays: number;
  nextUnreadVerseId: string;
  todayVerseIds: readonly string[];
}

const STANDARD_CHAPTER_COUNTS: readonly number[] = [
  47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 34, 27, 20, 24, 28, 78,
];

const GITA_21_DAYS_IDS: readonly string[] = [
  "1.1", "1.28", "1.47",
  "2.3", "2.11", "2.14", "2.20", "2.47", "2.56",
  "3.4", "3.8", "3.19", "3.21",
  "4.1", "4.7", "4.38", "4.39",
  "5.10", "5.18", "5.22",
  "6.5", "6.6", "6.16", "6.35",
  "7.7", "7.14", "7.16",
  "8.5", "8.7", "8.15",
  "9.22", "9.26", "9.30",
  "10.8", "10.20", "10.41",
  "11.12", "11.33", "11.55",
  "12.8", "12.13", "12.14",
  "13.2", "13.7", "13.28",
  "14.5", "14.24", "14.25",
  "15.1", "15.15", "15.20",
  "16.1", "16.2", "16.3",
  "17.14", "17.15", "17.16",
  "18.30", "18.37", "18.45", "18.48", "18.63", "18.73",
];

const ESSENTIAL_42_IDS: readonly string[] = [
  "2.3", "2.14", "2.20", "2.22", "2.31", "2.33", "2.38", "2.47", "2.48", "2.56", "2.62", "2.63",
  "3.8", "3.19", "3.21", "3.35",
  "4.7", "4.8", "4.38", "4.39",
  "5.18", "5.21",
  "6.5", "6.6", "6.9", "6.16", "6.17", "6.26", "6.34", "6.35",
  "9.22",
  "12.13", "12.14",
  "16.1", "16.2", "16.3",
  "17.14", "17.15", "17.16",
  "18.48", "18.63", "18.73",
];

function buildAllVerseIds(): readonly string[] {
  const ids: string[] = [];
  for (let i = 0; i < STANDARD_CHAPTER_COUNTS.length; i++) {
    const verseCount = STANDARD_CHAPTER_COUNTS[i] ?? 0;
    const chapter = i + 1;
    for (let v = 1; v <= verseCount; v++) {
      ids.push(`${chapter}.${v}`);
    }
  }
  return ids;
}

const ALL_700_IDS: readonly string[] = buildAllVerseIds();

export const READING_PLANS: readonly ReadingPlan[] = [
  {
    id: "gita-21-days",
    title: "The Gita in 21 days",
    subtitle: "3 verses a day · about 3 minutes",
    versesPerDay: 3,
    verseIds: GITA_21_DAYS_IDS,
  },
  {
    id: "essential-42",
    title: "42 Essential Verses",
    subtitle: "14 days · about 3 minutes a day",
    versesPerDay: 3,
    verseIds: ESSENTIAL_42_IDS,
  },
  {
    id: "whole-gita",
    title: "The whole Gita",
    subtitle: "About 4½ months · 5 verses a day",
    versesPerDay: 5,
    verseIds: ALL_700_IDS,
  },
];

export function getPlanProgress(
  plan: ReadingPlan,
  readVersesSet: ReadonlySet<string>
): PlanProgress {
  const totalCount = plan.verseIds.length;
  const totalDays = Math.max(1, Math.ceil(totalCount / plan.versesPerDay));

  let completedCount = 0;
  let firstUnreadIndex = -1;
  for (let i = 0; i < totalCount; i++) {
    const id = plan.verseIds[i] ?? "";
    if (readVersesSet.has(id)) {
      completedCount += 1;
    } else if (firstUnreadIndex === -1) {
      firstUnreadIndex = i;
    }
  }

  const activeIndex = firstUnreadIndex === -1 ? totalCount - 1 : firstUnreadIndex;
  const currentDay = Math.min(totalDays, Math.floor(activeIndex / plan.versesPerDay) + 1);
  const start = (currentDay - 1) * plan.versesPerDay;
  const todayVerseIds = plan.verseIds.slice(start, start + plan.versesPerDay);
  const nextUnreadVerseId = plan.verseIds[activeIndex] ?? plan.verseIds[0] ?? "1.1";

  return {
    completedCount,
    totalCount,
    currentDay,
    totalDays,
    nextUnreadVerseId,
    todayVerseIds,
  };
}
