import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { BackArrowIcon } from "../components/Icons";
import { PageShell } from "../components/PageShell";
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
          style={[styles.title, { color: palette.ink }]}
          {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
        >
          Saved Verses
        </Text>
      </View>

      <Text style={[styles.meta, { color: palette.muted }]}>
        {`${state.bookmarks.length} ${state.bookmarks.length === 1 ? "verse" : "verses"} saved`}
      </Text>

      <View style={styles.list}>
        {state.bookmarks.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: palette.surface }]}>
            <Text style={[styles.body, { color: palette.muted }]}>
              No verses saved yet. Tap the heart button in any verse to bookmark it.
            </Text>
          </View>
        ) : (
          state.bookmarks.map((id) => {
            const verse = verseMap?.get(id) ?? getBundledVerseSync(id) ?? null;
            return (
              <View key={id} style={[styles.card, { backgroundColor: palette.surface }]}>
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
                    style={[styles.removeButton, { backgroundColor: palette.surfaceElevated }]}
                  >
                    <Text style={[styles.removeText, { color: palette.muted }]}>Remove</Text>
                  </Pressable>
                </View>
                {verse ? (
                  <View style={styles.versePreview}>
                    <Text style={[styles.speakerText, { color: palette.muted }]}>
                      {`${verse.speaker} said`}
                    </Text>
                    <Text style={[styles.body, { color: palette.ink }]}>
                      {verse.translation_en}
                    </Text>
                  </View>
                ) : (
                  <Text style={[styles.meta, { color: palette.muted }]}>Loading verse…</Text>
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 48,
    marginBottom: 8,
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
  title: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 26,
    fontWeight: "600",
  },
  meta: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    marginBottom: 16,
  },
  list: {
    gap: 12,
  },
  emptyCard: {
    borderRadius: 16,
    padding: 20,
  },
  card: {
    borderRadius: 16,
    padding: 16,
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
    fontWeight: "600",
    minHeight: 44,
    paddingVertical: 10,
  },
  removeButton: {
    borderRadius: 999,
    minHeight: 44,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  removeText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    fontWeight: "500",
  },
  versePreview: {
    gap: 6,
  },
  speakerText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 12,
    fontWeight: "500",
  },
  body: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 26,
  },
});
