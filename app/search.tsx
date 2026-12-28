import { Link } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { BackArrowIcon } from "../components/Icons";
import { PageShell } from "../components/PageShell";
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
        setLoadError(err instanceof Error ? err.message : "Failed to load verse index.");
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
          Search
        </Text>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: palette.muted }]}>
          Search by verse reference or English word
        </Text>
        <TextInput
          accessibilityLabel="Search by verse reference or English word"
          value={query}
          onChangeText={setQuery}
          placeholder="e.g. 2.47, action, wisdom, duty"
          placeholderTextColor={palette.muted}
          autoCapitalize="none"
          autoCorrect={false}
          style={[
            styles.input,
            {
              borderColor: palette.rule,
              backgroundColor: palette.surface,
              color: palette.ink,
            },
          ]}
        />
      </View>

      {loadError ? (
        <Text style={[styles.meta, { color: palette.ink }]}>{loadError}</Text>
      ) : verses === null ? (
        <Text style={[styles.meta, { color: palette.muted }]}>Loading 700 verses…</Text>
      ) : !query.trim() ? (
        <Text style={[styles.meta, { color: palette.muted }]}>
          All 700 English verses indexed offline on this device.
        </Text>
      ) : results.length === 0 ? (
        <Text style={[styles.body, { color: palette.muted }]}>
          {`No matches for "${query.trim()}".`}
        </Text>
      ) : (
        <View style={styles.resultsWrap}>
          <Text style={[styles.meta, { color: palette.muted }]}>
            {`${results.length} ${results.length === 1 ? "match" : "matches"} shown`}
          </Text>
          <View style={styles.list}>
            {results.map((item) => (
              <Link
                key={item.verse.id}
                href={`/verse/${item.verse.id}`}
                accessibilityRole="link"
                style={[styles.resultCard, { backgroundColor: palette.surface }]}
              >
                <View style={styles.resultInner}>
                  <View style={styles.resultHeader}>
                    <Text style={[styles.refText, { color: palette.accent }]}>
                      {`BG ${item.verse.id}`}
                    </Text>
                    <Text style={[styles.matchTag, { color: palette.muted }]}>
                      {`${item.verse.speaker} said`}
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 48,
    marginBottom: 14,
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
  fieldGroup: {
    gap: 8,
    marginBottom: 16,
  },
  fieldLabel: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 16,
  },
  meta: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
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
    gap: 10,
  },
  resultCard: {
    borderRadius: 16,
    padding: 16,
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
    fontWeight: "600",
  },
  matchTag: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 12,
  },
  resultEn: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 25,
  },
});
