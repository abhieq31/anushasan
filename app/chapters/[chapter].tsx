import { Link, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { BackArrowIcon, GridIcon } from "../../components/Icons";
import { PageShell } from "../../components/PageShell";
import { CHAPTERS, CHAPTERS_BY_NUMBER } from "../../lib/gita-catalog";
import { loadChapterVerses } from "../../lib/gita-loader";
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

  const [loaded, setLoaded] = useState<LoadedChapterState | null>(null);
  const [wholeChapterMode, setWholeChapterMode] = useState(false);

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

  if (!info) {
    return (
      <PageShell activeTab="home">
        <View style={styles.topBar}>
          <Link href="/" accessibilityRole="link" accessibilityLabel="Back to Chapters" style={styles.iconBtn}>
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

  return (
    <PageShell activeTab="home">
      {/* Top Bar matching Reference Screenshot 3 (no ads, no Remove Ads) */}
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
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.stripScroll, { flexGrow: 0, flexShrink: 0, height: 46, borderBottomColor: palette.rule }]}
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
                  borderBottomColor: active ? palette.ink : "transparent",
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

      {/* Whole Chapter Reading Toggle Pill */}
      <Pressable
        accessibilityRole="button"
        {...(isWeb ? ({ "aria-pressed": wholeChapterMode } as Record<string, boolean>) : {})}
        onPress={() => setWholeChapterMode((prev) => !prev)}
        style={[
          styles.modePill,
          {
            backgroundColor: wholeChapterMode ? palette.pillBg : palette.surface,
            borderColor: wholeChapterMode ? palette.accent : "transparent",
          },
        ]}
      >
        <Text
          style={[
            styles.modePillText,
            { color: wholeChapterMode ? palette.accent : palette.ink },
          ]}
        >
          {wholeChapterMode ? "Showing whole chapter · Switch to verse list" : "Whole chapter, English reading"}
        </Text>
      </Pressable>

      {errorMsg ? (
        <View style={[styles.statusCard, { backgroundColor: palette.surface }]}>
          <Text style={[styles.body, { color: palette.ink }]}>{errorMsg}</Text>
        </View>
      ) : verses === null ? (
        <View style={[styles.statusCard, { backgroundColor: palette.surface }]}>
          <Text style={[styles.metaMono, { color: palette.muted }]}>Loading verses…</Text>
        </View>
      ) : wholeChapterMode ? (
        <View style={[styles.readingCard, { backgroundColor: palette.surface }]}>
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
                    <Text style={[styles.inlineNum, { color: palette.accent }]}>{`${v.verse}  `}</Text>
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

                <View style={[styles.groupCard, { backgroundColor: palette.surface }]}>
                  {group.verses.map((v, idx) => {
                    const preview = v.translation_en.replace(/\n/g, " ");
                    const isLast = idx === group.verses.length - 1;
                    return (
                      <Link
                        key={v.id}
                        href={`/verse/${v.id}`}
                        accessibilityRole="link"
                        accessibilityLabel={isWeb ? undefined : `Verse ${v.verse}: ${preview}`}
                        style={[
                          styles.verseRow,
                          !isLast ? { borderBottomWidth: 1, borderBottomColor: palette.rule } : undefined,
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
    fontSize: 19,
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
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
  statusCard: {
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
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
  },
  groupCard: {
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
    fontSize: 16,
    lineHeight: 23,
  },
  readingCard: {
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
