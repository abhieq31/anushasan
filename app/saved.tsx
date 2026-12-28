import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { PageShell } from "../components/PageShell";
import copy from "../data/copy.json";
import { getBundledVerseSync, loadAllVerses } from "../lib/gita-loader";
import { useAppState } from "../lib/state";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import type { GitaVerse } from "../lib/types";

export default function SavedScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const { state, toggleBookmark } = useAppState();
  const [verseMap, setVerseMap] = useState<Map<string, GitaVerse> | null>(null);

  useEffect(() => {
    if (state.bookmarks.length === 0) return;
    let active = true;
    loadAllVerses()
      .then((all) => {
        if (!active) return;
        setVerseMap(new Map(all.map((v) => [v.id, v])));
      })
      .catch(() => {
        // Fall back to bundled today-pool entries if full dataset fails to load.
      });
    return () => {
      active = false;
    };
  }, [state.bookmarks.length]);

  return (
    <PageShell>
      <View
        style={[styles.topBand, { borderBottomColor: palette.rule }]}
        {...(isWeb ? ({ role: "navigation", "aria-label": "Breadcrumb" } as Record<string, string>) : {})}
      >
        <Link href="/" style={[styles.navLink, { color: palette.accent }]} accessibilityRole="link">
          {`← ${copy.headings.orderOfTheDay}`}
        </Link>
        <Link
          href="/search"
          style={[styles.navLink, { color: palette.accent }]}
          accessibilityRole="link"
        >
          {copy.headings.search}
        </Link>
      </View>

      <Text
        accessibilityRole="header"
        style={[styles.title, { color: palette.ink }]}
        {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
      >
        {copy.headings.saved}
      </Text>

      <Text style={[styles.metaMono, { color: palette.muted }]}>
        {`${state.bookmarks.length} ${state.bookmarks.length === 1 ? "verse" : "verses"} bookmarked`}
      </Text>

      <View style={[styles.list, { borderTopColor: palette.rule }]}>
        {state.bookmarks.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={[styles.body, { color: palette.muted }]}>
              No verses saved yet. Tap Save on Today or in the chapter reader.
            </Text>
          </View>
        ) : (
          state.bookmarks.map((id) => {
            const verse = verseMap?.get(id) ?? getBundledVerseSync(id) ?? null;
            return (
              <View key={id} style={[styles.card, { borderBottomColor: palette.rule }]}>
                <View style={styles.cardHeader}>
                  <Link
                    href={`/verse/${id}`}
                    accessibilityRole="link"
                    style={[styles.refLink, { color: palette.accent }]}
                  >
                    {`BG ${id} →`}
                  </Link>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove BG ${id} from saved`}
                    onPress={() => toggleBookmark(id)}
                    style={[styles.removeButton, { borderColor: palette.rule }]}
                  >
                    <Text style={[styles.removeText, { color: palette.muted }]}>Remove</Text>
                  </Pressable>
                </View>
                {verse ? (
                  <View style={styles.versePreview}>
                    <Text style={[styles.speakerText, { color: palette.muted }]}>
                      {verse.speaker.toUpperCase()}
                    </Text>
                    <Text style={[styles.body, { color: palette.ink }]}>
                      {verse.translation_en}
                    </Text>
                  </View>
                ) : (
                  <Text style={[styles.metaMono, { color: palette.muted }]}>Loading verse…</Text>
                )}
              </View>
            );
          })
        )}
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
    gap: 12,
  },
  navLink: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    minHeight: 44,
    paddingVertical: 12,
  },
  title: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 30,
    lineHeight: 38,
    marginTop: 24,
    marginBottom: 6,
  },
  metaMono: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    marginBottom: 20,
  },
  list: {
    borderTopWidth: 1,
  },
  emptyBox: {
    paddingVertical: 28,
  },
  card: {
    borderBottomWidth: 1,
    paddingVertical: 18,
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  refLink: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 14,
    minHeight: 44,
    paddingVertical: 10,
  },
  removeButton: {
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  removeText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  versePreview: {
    gap: 6,
  },
  speakerText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 1,
  },
  body: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 26,
  },
});
