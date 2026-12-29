import { Link, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { BackArrowIcon, CheckIcon, GridIcon, HeartIcon } from "../../components/Icons";
import { PageShell } from "../../components/PageShell";
import { SacredHalo } from "../../components/SacredHalo";
import { CHAPTERS, CHAPTERS_BY_NUMBER } from "../../lib/gita-catalog";
import { loadChapterVerses } from "../../lib/gita-loader";
import { useAppState } from "../../lib/state";
import { FONT_FAMILIES, useTheme } from "../../lib/theme";
import type { GitaVerse, VerseSpeaker } from "../../lib/types";

interface LoadedChapterState {
  chapter: number;
  verses: readonly GitaVerse[] | null;
  error: string | null;
}

interface SpeakerGroup {
  speaker: VerseSpeaker;
  startVerse: number;
  endVerse: number;
  verses: GitaVerse[];
}

function groupVersesBySpeaker(verses: readonly GitaVerse[]): SpeakerGroup[] {
  const groups: SpeakerGroup[] = [];
  for (const v of verses) {
    const last = groups[groups.length - 1];
    if (last && last.speaker === v.speaker) {
      last.verses.push(v);
      last.endVerse = v.verse;
    } else {
      groups.push({
        speaker: v.speaker,
        startVerse: v.verse,
        endVerse: v.verse,
        verses: [v],
      });
    }
  }
  return groups;
}

export default function ChapterDetailScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const params = useLocalSearchParams<{ chapter?: string }>();
  const chapterNum = Number.parseInt(params.chapter ?? "", 10);
  const info = Number.isInteger(chapterNum) ? CHAPTERS_BY_NUMBER.get(chapterNum) : undefined;
  const { state } = useAppState();

  const [loaded, setLoaded] = useState<LoadedChapterState | null>(null);
  const [wholeChapterMode, setWholeChapterMode] = useState(false);
  const stripRef = useRef<ComponentRef<typeof ScrollView> | null>(null);

  const scrollToActiveChapter = useCallback((): void => {
    if (!info) return;
    stripRef.current?.scrollTo({
      x: Math.max(0, (info.chapter - 1) * 96 - 80),
      animated: false,
    });
  }, [info]);

  useEffect(() => {
    scrollToActiveChapter();
  }, [scrollToActiveChapter]);

  useEffect(() => {
    if (!info) {
      return;
    }
    let active = true;
    loadChapterVerses(info.chapter)
      .then((list) => {
        if (active) {
          setLoaded({ chapter: info.chapter, verses: list, error: null });
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setLoaded({
            chapter: info.chapter,
            verses: null,
            error: err instanceof Error ? err.message : "Failed to load chapter verses.",
          });
        }
      });
    return () => {
      active = false;
    };
  }, [info]);

  const currentLoaded = info && loaded?.chapter === info.chapter ? loaded : null;
  const verses = currentLoaded?.verses ?? null;
  const errorMsg = currentLoaded?.error ?? null;

  const speakerGroups = useMemo(() => {
    if (!verses) return [];
    return groupVersesBySpeaker(verses);
  }, [verses]);

  const readSet = useMemo(() => new Set<string>(state.readVerses), [state.readVerses]);
  const bookmarkSet = useMemo(() => new Set<string>(state.bookmarks), [state.bookmarks]);

  const { readInChapter, nextUnreadNum } = useMemo(() => {
    if (!info) return { readInChapter: 0, nextUnreadNum: 1 };
    let count = 0;
    let firstUnread = 0;
    for (let v = 1; v <= info.verseCount; v++) {
      if (readSet.has(`${info.chapter}.${v}`)) {
        count += 1;
      } else if (firstUnread === 0) {
        firstUnread = v;
      }
    }
    return { readInChapter: count, nextUnreadNum: firstUnread || 1 };
  }, [info, readSet]);

  if (!info) {
    return (
      <PageShell activeTab="home">
        <View style={styles.topBar}>
          <Link
            href="/"
            accessibilityRole="link"
            accessibilityLabel="Back to Chapters"
            style={styles.iconBtn}
          >
            <View style={styles.iconCenter}>
              <BackArrowIcon color={palette.ink} />
            </View>
          </Link>
          <Text
            accessibilityRole="header"
            style={[styles.topTitle, { color: palette.ink }]}
            {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
          >
            Chapter not found
          </Text>
          <View style={styles.spacer} />
        </View>
        <Text style={[styles.body, { color: palette.muted }]}>
          Valid chapters are 1 through 18.
        </Text>
      </PageShell>
    );
  }

  const chapterPct = info.verseCount > 0 ? Math.min(100, (readInChapter / info.verseCount) * 100) : 0;
  const isCompleted = info.verseCount > 0 && readInChapter >= info.verseCount;

  return (
    <PageShell activeTab="home">
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Link
          href="/"
          accessibilityRole="link"
          accessibilityLabel="Back to Chapters"
          style={styles.iconBtn}
        >
          <View style={styles.iconCenter}>
            <BackArrowIcon color={palette.ink} />
          </View>
        </Link>

        <Text
          accessibilityRole="header"
          numberOfLines={1}
          style={[styles.topTitle, { color: palette.ink }]}
          {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
        >
          {info.titleEn}
        </Text>

        <Link
          href="/"
          accessibilityRole="link"
          accessibilityLabel="All Chapters"
          style={styles.iconBtn}
        >
          <View style={styles.iconCenter}>
            <GridIcon color={palette.ink} size={20} />
          </View>
        </Link>
      </View>

      {/* Horizontal Chapter Strip */}
      <ScrollView
        ref={stripRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        onLayout={scrollToActiveChapter}
        style={[
          styles.stripScroll,
          { flexGrow: 0, flexShrink: 0, height: 46, borderBottomColor: palette.rule },
        ]}
        contentContainerStyle={styles.stripContent}
      >
        {CHAPTERS.map((ch) => {
          const active = ch.chapter === info.chapter;
          return (
            <Link
              key={ch.chapter}
              href={`/chapters/${ch.chapter}`}
              accessibilityRole="link"
              accessibilityLabel={`Chapter ${ch.chapter}`}
              {...(isWeb && active ? ({ "aria-current": "page" } as Record<string, string>) : {})}
              style={[
                styles.stripTab,
                {
                  borderBottomColor: active ? palette.accent : "transparent",
                },
              ]}
            >
              <Text
                style={[
                  styles.stripLabel,
                  {
                    color: active ? palette.ink : palette.muted,
                    fontWeight: active ? "600" : "400",
                  },
                ]}
              >
                {`Chapter ${ch.chapter}`}
              </Text>
            </Link>
          );
        })}
      </ScrollView>

      {/* Chapter Hero Card */}
      <View
        style={[
          styles.heroCard,
          {
            backgroundColor: palette.featuredBg,
            borderColor: isCompleted ? palette.gold : palette.rule,
          },
        ]}
      >
        <SacredHalo size={160} style={styles.heroHalo} />
        <Text style={[styles.heroEyebrow, { color: isCompleted ? palette.gold : palette.accent }]}>
          {`CHAPTER ${info.chapter} OF 18`}
        </Text>
        <Text style={[styles.heroTitle, { color: palette.ink }]}>{info.titleEn}</Text>
        <View style={[styles.progressTrack, { backgroundColor: palette.pillBg }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${chapterPct}%`,
                backgroundColor: isCompleted ? palette.gold : palette.accent,
              },
            ]}
          />
        </View>
        <View style={styles.heroFooter}>
          <Text style={[styles.heroMeta, { color: palette.muted }]}>
            {`${readInChapter} of ${info.verseCount} verses read`}
          </Text>
          <Link
            href={`/verse/${info.chapter}.${nextUnreadNum}`}
            accessibilityRole="link"
            style={styles.heroCtaLink}
          >
            <Text style={[styles.heroCtaText, { color: palette.accent }]}>
              {readInChapter > 0 && !isCompleted
                ? `Continue Verse ${nextUnreadNum} →`
                : isCompleted
                  ? "Read again from Verse 1 →"
                  : "Start at Verse 1 →"}
            </Text>
          </Link>
        </View>
      </View>

      {/* Whole Chapter Reading Toggle Pill */}
      <Pressable
        accessibilityRole="button"
        {...(isWeb ? ({ "aria-pressed": wholeChapterMode } as Record<string, boolean>) : {})}
        onPress={() => setWholeChapterMode((prev) => !prev)}
        style={[
          styles.modePill,
          {
            backgroundColor: wholeChapterMode ? palette.pillBg : palette.surface,
            borderColor: wholeChapterMode ? palette.accent : palette.rule,
          },
        ]}
      >
        <Text
          style={[
            styles.modePillText,
            { color: wholeChapterMode ? palette.accent : palette.ink },
          ]}
        >
          {wholeChapterMode
            ? "Showing whole chapter · Switch to verse list"
            : "Whole chapter, English reading"}
        </Text>
      </Pressable>

      {errorMsg ? (
        <View style={[styles.statusCard, { backgroundColor: palette.surface, borderColor: palette.rule }]}>
          <Text style={[styles.body, { color: palette.ink }]}>{errorMsg}</Text>
        </View>
      ) : verses === null ? (
        <View style={[styles.statusCard, { backgroundColor: palette.surface, borderColor: palette.rule }]}>
          <Text style={[styles.metaMono, { color: palette.muted }]}>Loading verses…</Text>
        </View>
      ) : wholeChapterMode ? (
        <View
          style={[
            styles.readingCard,
            { backgroundColor: palette.surface, borderColor: palette.rule },
          ]}
        >
          {speakerGroups.map((group) => (
            <View key={`${group.speaker}-${group.startVerse}`} style={styles.readingGroup}>
              <Text style={[styles.speakerTitle, { color: palette.accent }]}>
                {`${group.speaker} said`}
              </Text>
              {group.verses.map((v) => (
                <Link
                  key={v.id}
                  href={`/verse/${v.id}`}
                  accessibilityRole="link"
                  style={styles.readingRow}
                >
                  <Text style={[styles.readingParagraph, { color: palette.ink }]}>
                    <Text style={[styles.inlineNum, { color: palette.accent }]}>
                      {`${v.verse}  `}
                    </Text>
                    {v.translation_en}
                  </Text>
                </Link>
              ))}
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.groupsList}>
          {speakerGroups.map((group) => {
            const rangeLabel =
              group.startVerse === group.endVerse
                ? `Verse ${group.startVerse}`
                : `Verses ${group.startVerse}–${group.endVerse}`;

            return (
              <View key={`${group.speaker}-${group.startVerse}`} style={styles.groupBlock}>
                <View style={styles.groupHeader}>
                  <Text style={[styles.speakerTitle, { color: palette.accent }]}>
                    {`${group.speaker} said`}
                  </Text>
                  <Text style={[styles.rangeLabel, { color: palette.muted }]}>{rangeLabel}</Text>
                </View>

                <View
                  style={[
                    styles.groupCard,
                    { backgroundColor: palette.surface, borderColor: palette.rule },
                  ]}
                >
                  {group.verses.map((v, idx) => {
                    const preview = v.translation_en.replace(/\n/g, " ");
                    const isLast = idx === group.verses.length - 1;
                    const isRead = readSet.has(v.id);
                    const isSaved = bookmarkSet.has(v.id);

                    return (
                      <Link
                        key={v.id}
                        href={`/verse/${v.id}`}
                        accessibilityRole="link"
                        accessibilityLabel={isWeb ? undefined : `Verse ${v.verse}: ${preview}`}
                        style={[
                          styles.verseRow,
                          !isLast
                            ? { borderBottomWidth: 1, borderBottomColor: palette.rule }
                            : undefined,
                        ]}
                      >
                        <View style={styles.verseRowInner}>
                          <Text style={[styles.verseNum, { color: palette.accent }]}>
                            {String(v.verse)}
                          </Text>
                          <Text
                            numberOfLines={2}
                            style={[styles.versePreview, { color: palette.ink }]}
                          >
                            {preview}
                          </Text>
                          {isRead || isSaved ? (
                            <View
                              importantForAccessibility="no-hide-descendants"
                              {...(isWeb ? ({ "aria-hidden": true } as Record<string, boolean>) : {})}
                              style={styles.statusMarkers}
                            >
                              {isSaved ? (
                                <HeartIcon color={palette.gold} filled size={13} />
                              ) : null}
                              {isRead ? (
                                <CheckIcon color={palette.accent} size={13} />
                              ) : null}
                            </View>
                          ) : null}
                        </View>
                      </Link>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>
      )}
    </PageShell>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    minHeight: 48,
    marginBottom: 4,
  },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCenter: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  spacer: {
    width: 44,
  },
  topTitle: {
    flex: 1,
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 18,
    fontWeight: "600",
  },
  stripScroll: {
    borderBottomWidth: 1,
    marginHorizontal: -16,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  stripContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stripTab: {
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 2,
    justifyContent: "center",
  },
  stripLabel: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 14,
  },
  heroCard: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 12,
    marginBottom: 14,
    gap: 10,
    overflow: "hidden",
    position: "relative",
  },
  heroHalo: {
    position: "absolute",
    right: -40,
    top: -40,
  },
  heroEyebrow: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 0.9,
  },
  heroTitle: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 24,
    lineHeight: 30,
  },
  progressTrack: {
    height: 5,
    borderRadius: 999,
    overflow: "hidden",
    width: "100%",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  heroFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  heroMeta: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  heroCtaLink: {
    minHeight: 40,
    justifyContent: "center",
  },
  heroCtaText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 14,
    fontWeight: "600",
  },
  modePill: {
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 46,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  modePillText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  statusCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
  },
  body: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 17,
    lineHeight: 26,
  },
  metaMono: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
  },
  groupsList: {
    gap: 20,
  },
  groupBlock: {
    gap: 8,
  },
  groupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingHorizontal: 4,
  },
  speakerTitle: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 15,
    fontWeight: "600",
  },
  rangeLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  groupCard: {
    borderWidth: 1,
    borderRadius: 16,
    overflow: "hidden",
  },
  verseRow: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 62,
    justifyContent: "center",
  },
  verseRowInner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    width: "100%",
  },
  verseNum: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 14,
    fontWeight: "600",
    minWidth: 26,
    paddingTop: 2,
  },
  versePreview: {
    flex: 1,
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 15,
    lineHeight: 22,
  },
  statusMarkers: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingTop: 4,
  },
  readingCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    gap: 22,
  },
  readingGroup: {
    gap: 10,
  },
  readingRow: {
    paddingVertical: 4,
  },
  readingParagraph: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 18,
    lineHeight: 29,
  },
  inlineNum: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    fontWeight: "600",
  },
});
