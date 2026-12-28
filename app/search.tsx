import { Link } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { PageShell } from "../components/PageShell";
import copy from "../data/copy.json";
import { loadAllVerses, loadWordForWordMap } from "../lib/gita-loader";
import { searchVerses } from "../lib/search";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import type { GitaVerse } from "../lib/types";

export default function SearchScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const [query, setQuery] = useState("");
  const [verses, setVerses] = useState<readonly GitaVerse[] | null>(null);
  const [wfwMap, setWfwMap] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([loadAllVerses(), loadWordForWordMap()])
      .then(([all, wfw]) => {
        if (!active) return;
        setVerses(all);
        setWfwMap(wfw);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Failed to load Gita index.");
      });
    return () => {
      active = false;
    };
  }, []);

  const results = useMemo(() => {
    if (!verses || !query.trim()) return [];
    return searchVerses(query, verses, wfwMap, 30);
  }, [query, verses, wfwMap]);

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
          href="/chapters"
          style={[styles.navLink, { color: palette.accent }]}
          accessibilityRole="link"
        >
          {copy.headings.chapters}
        </Link>
      </View>

      <Text
        accessibilityRole="header"
        style={[styles.title, { color: palette.ink }]}
        {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
      >
        {copy.headings.search}
      </Text>

      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: palette.muted }]}>
          Search verse, English, IAST, Sanskrit, or word-for-word
        </Text>
        <TextInput
          accessibilityLabel="Search verse, English, IAST, Sanskrit, or word-for-word"
          value={query}
          onChangeText={setQuery}
          placeholder="e.g. 2.47, equanimity, karma, धृतराष्ट्र"
          placeholderTextColor={palette.muted}
          autoCapitalize="none"
          autoCorrect={false}
          style={[
            styles.input,
            { borderColor: palette.rule, backgroundColor: palette.surface, color: palette.ink },
          ]}
        />
      </View>

      {loadError ? (
        <Text style={[styles.metaMono, { color: palette.ink }]}>{loadError}</Text>
      ) : verses === null ? (
        <Text style={[styles.metaMono, { color: palette.muted }]}>Loading 700-verse index…</Text>
      ) : !query.trim() ? (
        <Text style={[styles.metaMono, { color: palette.muted }]}>
          700 verses and 1905 word-for-word meanings indexed offline.
        </Text>
      ) : results.length === 0 ? (
        <Text style={[styles.body, { color: palette.muted }]}>
          {`No matches for "${query.trim()}".`}
        </Text>
      ) : (
        <View style={styles.resultsWrap}>
          <Text style={[styles.metaMono, { color: palette.muted }]}>
            {`${results.length} ${results.length === 1 ? "match" : "matches"} shown`}
          </Text>
          <View style={[styles.list, { borderTopColor: palette.rule }]}>
            {results.map((item) => (
              <Link
                key={item.verse.id}
                href={`/verse/${item.verse.id}`}
                accessibilityRole="link"
                style={[styles.resultRow, { borderBottomColor: palette.rule }]}
              >
                <View style={styles.resultInner}>
                  <View style={styles.resultHeader}>
                    <Text style={[styles.refText, { color: palette.accent }]}>
                      {`BG ${item.verse.id}`}
                    </Text>
                    <Text style={[styles.matchTag, { color: palette.muted }]}>
                      {`${item.verse.speaker.toUpperCase()} · ${item.matchedIn.replace("_", " ").toUpperCase()}`}
                    </Text>
                  </View>
                  <Text style={[styles.resultEn, { color: palette.ink }]}>
                    {item.verse.translation_en}
                  </Text>
                </View>
              </Link>
            ))}
          </View>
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
    marginBottom: 16,
  },
  fieldGroup: {
    gap: 8,
    marginBottom: 18,
  },
  fieldLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  input: {
    borderWidth: 1,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 17,
  },
  metaMono: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    marginBottom: 12,
  },
  body: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 26,
  },
  resultsWrap: {
    marginTop: 4,
  },
  list: {
    borderTopWidth: 1,
  },
  resultRow: {
    borderBottomWidth: 1,
    paddingVertical: 16,
  },
  resultInner: {
    gap: 6,
    width: "100%",
  },
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    flexWrap: "wrap",
    gap: 8,
  },
  refText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
  },
  matchTag: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  resultEn: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 25,
  },
});
