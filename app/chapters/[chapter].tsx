import { Link, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { PageShell } from "../../components/PageShell";
import copy from "../../data/copy.json";
import { CHAPTERS_BY_NUMBER } from "../../lib/gita-catalog";
import { loadChapterVerses } from "../../lib/gita-loader";
import { FONT_FAMILIES, useTheme } from "../../lib/theme";
import type { GitaVerse } from "../../lib/types";

interface LoadedChapterState {
  chapter: number;
  verses: readonly GitaVerse[] | null;
  error: string | null;
}

export default function ChapterDetailScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const params = useLocalSearchParams<{ chapter?: string }>();
  const chapterNum = Number.parseInt(params.chapter ?? "", 10);
  const info = Number.isInteger(chapterNum) ? CHAPTERS_BY_NUMBER.get(chapterNum) : undefined;

  const [loaded, setLoaded] = useState<LoadedChapterState | null>(null);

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

  if (!info) {
    return (
      <PageShell>
        <View style={[styles.topBand, { borderBottomColor: palette.rule }]}>
          <Link href="/chapters" style={[styles.backLink, { color: palette.accent }]}>
            {`← ${copy.headings.chapters}`}
          </Link>
        </View>
        <Text
          accessibilityRole="header"
          style={[styles.titleEn, { color: palette.ink }]}
          {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
        >
          Chapter not found
        </Text>
        <Text style={[styles.body, { color: palette.muted }]}>
          Valid chapters are 1 through 18.
        </Text>
      </PageShell>
    );
  }

  const numStr = String(info.chapter).padStart(2, "0");

  return (
    <PageShell>
      <View
        style={[styles.topBand, { borderBottomColor: palette.rule }]}
        {...(isWeb ? ({ role: "navigation", "aria-label": "Breadcrumb" } as Record<string, string>) : {})}
      >
        <Link
          href="/chapters"
          style={[styles.backLink, { color: palette.accent }]}
          accessibilityRole="link"
          accessibilityLabel="Back to 18 Chapters"
        >
          {`← ${copy.headings.chapters}`}
        </Link>
        <Text style={[styles.metaMono, { color: palette.muted }]}>
          {`${info.verseCount} verses`}
        </Text>
      </View>

      <View style={styles.header}>
        <Text style={[styles.chapterEyebrow, { color: palette.accent }]}>
          {`CHAPTER ${numStr}`}
        </Text>
        <Text
          accessibilityRole="header"
          style={[styles.titleSanskrit, { color: palette.ink }]}
          {...(isWeb ? ({ "aria-level": 1, lang: "sa" } as Record<string, number | string>) : {})}
        >
          {info.titleSanskrit}
        </Text>
        <Text style={[styles.titleEn, { color: palette.muted }]}>{info.titleEn}</Text>

        <Link
          href={`/verse/${info.chapter}.1`}
          style={[styles.startLink, { borderColor: palette.accent, color: palette.accent }]}
          accessibilityRole="link"
          accessibilityLabel={`Read from Verse 1 (Chapter ${info.chapter})`}
        >
          Read from Verse 1 →
        </Link>
      </View>

      {errorMsg ? (
        <View style={[styles.statusBox, { borderColor: palette.rule }]}>
          <Text style={[styles.body, { color: palette.ink }]}>{errorMsg}</Text>
        </View>
      ) : verses === null ? (
        <View style={styles.statusBox}>
          <Text style={[styles.metaMono, { color: palette.muted }]}>Loading verses…</Text>
        </View>
      ) : (
        <View style={[styles.list, { borderTopColor: palette.rule }]}>
          {verses.map((v) => {
            const preview = v.translation_en.replace(/\n/g, " ");
            return (
              <Link
                key={v.id}
                href={`/verse/${v.id}`}
                accessibilityRole="link"
                accessibilityLabel={isWeb ? undefined : `Verse ${v.id}: ${preview}`}
                style={[styles.row, { borderBottomColor: palette.rule }]}
              >
                <View style={styles.rowInner}>
                  <Text style={[styles.verseRef, { color: palette.accent }]}>{v.id}</Text>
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
      )}
    </PageShell>
  );
}

const styles = StyleSheet.create({
  topBand: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    paddingBottom: 8,
    minHeight: 44,
  },
  backLink: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    minHeight: 44,
    paddingVertical: 12,
    paddingRight: 12,
  },
  metaMono: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  header: {
    paddingTop: 24,
    paddingBottom: 24,
    gap: 8,
  },
  chapterEyebrow: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    letterSpacing: 1.2,
  },
  titleSanskrit: {
    fontFamily: FONT_FAMILIES.sanskrit,
    fontSize: 28,
    lineHeight: 42,
  },
  titleEn: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 20,
    lineHeight: 28,
  },
  body: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 17,
    lineHeight: 26,
  },
  startLink: {
    alignSelf: "flex-start",
    marginTop: 12,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 12,
    minHeight: 44,
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
  },
  statusBox: {
    paddingVertical: 24,
    borderTopWidth: 1,
  },
  list: {
    borderTopWidth: 1,
  },
  row: {
    borderBottomWidth: 1,
    paddingVertical: 14,
    minHeight: 52,
    justifyContent: "center",
  },
  rowInner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
    width: "100%",
  },
  verseRef: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    minWidth: 48,
    paddingTop: 2,
  },
  versePreview: {
    flex: 1,
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 24,
  },
});
