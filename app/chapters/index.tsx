import { Link } from "expo-router";
import { Platform, StyleSheet, Text, View } from "react-native";
import { PageShell } from "../../components/PageShell";
import copy from "../../data/copy.json";
import { CHAPTERS } from "../../lib/gita-catalog";
import { useAppState } from "../../lib/state";
import { FONT_FAMILIES, useTheme } from "../../lib/theme";

export default function ChaptersIndexScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const { state } = useAppState();

  return (
    <PageShell>
      <View
        style={[styles.topBand, { borderBottomColor: palette.rule }]}
        {...(isWeb ? ({ role: "navigation", "aria-label": "Breadcrumb" } as Record<string, string>) : {})}
      >
        <Link
          href="/"
          style={[styles.backLink, { color: palette.accent }]}
          accessibilityRole="link"
          accessibilityLabel="Back to Order of the Day"
        >
          {`← ${copy.headings.orderOfTheDay}`}
        </Link>
        <Text style={[styles.countText, { color: palette.muted }]}>700 verses</Text>
      </View>

      <Text
        accessibilityRole="header"
        style={[styles.title, { color: palette.ink }]}
        {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
      >
        {copy.headings.chapters}
      </Text>

      {state.lastReadVerseId ? (
        <Link
          href={`/verse/${state.lastReadVerseId}`}
          accessibilityRole="link"
          style={[
            styles.resumeBand,
            { borderColor: palette.accent, backgroundColor: palette.surface, color: palette.accent },
          ]}
        >
          {`Resume reading · BG ${state.lastReadVerseId} →`}
        </Link>
      ) : null}

      <View style={[styles.list, { borderTopColor: palette.rule }]}>
        {CHAPTERS.map((ch) => {
          const num = String(ch.chapter).padStart(2, "0");
          return (
            <Link
              key={ch.chapter}
              href={`/chapters/${ch.chapter}`}
              accessibilityRole="link"
              accessibilityLabel={
                isWeb ? undefined : `Chapter ${ch.chapter}: ${ch.titleEn}, ${ch.verseCount} verses`
              }
              style={[styles.row, { borderBottomColor: palette.rule }]}
            >
              <View style={styles.rowInner}>
                <Text style={[styles.chapterNum, { color: palette.accent }]}>{num}</Text>
                <View style={styles.rowText}>
                  <Text
                    style={[styles.titleSanskrit, { color: palette.ink }]}
                    {...(isWeb ? ({ lang: "sa" } as Record<string, string>) : {})}
                  >
                    {ch.titleSanskrit}
                  </Text>
                  <Text style={[styles.titleEn, { color: palette.muted }]}>{ch.titleEn}</Text>
                </View>
                <Text style={[styles.verseCount, { color: palette.muted }]}>
                  {`${ch.verseCount}`}
                </Text>
              </View>
            </Link>
          );
        })}
      </View>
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
  countText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  title: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 30,
    lineHeight: 38,
    marginTop: 24,
    marginBottom: 20,
  },
  resumeBand: {
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 44,
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    marginBottom: 20,
  },
  list: {
    borderTopWidth: 1,
  },
  row: {
    borderBottomWidth: 1,
    paddingVertical: 14,
    minHeight: 60,
    justifyContent: "center",
  },
  rowInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    width: "100%",
  },
  chapterNum: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 14,
    width: 28,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  titleSanskrit: {
    fontFamily: FONT_FAMILIES.sanskrit,
    fontSize: 17,
    lineHeight: 26,
  },
  titleEn: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 15,
    lineHeight: 22,
  },
  verseCount: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    textAlign: "right",
    minWidth: 28,
  },
});
