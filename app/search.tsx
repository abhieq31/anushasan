import { Link } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { BackArrowIcon, CloseIcon, SparkIcon } from "../components/Icons";
import { PageShell } from "../components/PageShell";
import { SacredHalo } from "../components/SacredHalo";
import { CHAPTERS_BY_NUMBER } from "../lib/gita-catalog";
import { loadAllVerses, loadConcerns, loadWordForWordMap } from "../lib/gita-loader";
import type { SandeshConcern } from "../lib/sandesh";
import { searchVerses } from "../lib/search";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import type { GitaVerse } from "../lib/types";

const LANDMARK_VERSES: readonly { id: string; label: string }[] = [
  { id: "2.47", label: "BG 2.47" },
  { id: "2.20", label: "BG 2.20" },
  { id: "6.5", label: "BG 6.5" },
  { id: "6.26", label: "BG 6.26" },
  { id: "12.13", label: "BG 12.13" },
  { id: "18.63", label: "BG 18.63" },
];

export default function SearchScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const [query, setQuery] = useState("");
  const [verses, setVerses] = useState<readonly GitaVerse[] | null>(null);
  const [wfwMap, setWfwMap] = useState<Record<string, string>>({});
  const [concerns, setConcerns] = useState<readonly SandeshConcern[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedConcernId, setSelectedConcernId] = useState<string | null>(null);
  const [showAllConcerns, setShowAllConcerns] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([loadAllVerses(), loadWordForWordMap(), loadConcerns()])
      .then(([all, wfw, loadedConcerns]) => {
        if (!active) return;
        setVerses(all);
        setWfwMap(wfw);
        setConcerns(loadedConcerns);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Failed to load verse index.");
      });
    return () => {
      active = false;
    };
  }, []);

  const verseById = useMemo(() => {
    if (!verses) return new Map<string, GitaVerse>();
    return new Map(verses.map((v) => [v.id, v]));
  }, [verses]);

  const results = useMemo(() => {
    if (!verses || !query.trim()) return [];
    return searchVerses(query, verses, wfwMap, 30);
  }, [query, verses, wfwMap]);

  const visibleConcerns = showAllConcerns ? concerns : concerns.slice(0, 10);
  const selectedConcern = useMemo(
    () => (selectedConcernId ? concerns.find((c) => c.id === selectedConcernId) ?? null : null),
    [concerns, selectedConcernId]
  );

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
        <View style={styles.titleCol}>
          <Text style={[styles.eyebrow, { color: palette.gold }]}>OFFLINE INDEX</Text>
          <Text
            accessibilityRole="header"
            style={[styles.title, { color: palette.ink }]}
            {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
          >
            Search
          </Text>
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: palette.muted }]}>
          Search by verse reference or English word
        </Text>
        <View
          style={[
            styles.inputWrap,
            {
              borderColor: palette.rule,
              backgroundColor: palette.surface,
            },
          ]}
        >
          <TextInput
            accessibilityLabel="Search by verse reference or English word"
            value={query}
            onChangeText={setQuery}
            placeholder="e.g. 2.47, action, wisdom, duty"
            placeholderTextColor={palette.muted}
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.input, { color: palette.ink }]}
          />
          {query.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery("")}
              style={styles.clearBtn}
            >
              <CloseIcon color={palette.muted} size={18} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {loadError ? (
        <Text style={[styles.meta, { color: palette.ink }]}>{loadError}</Text>
      ) : verses === null ? (
        <Text style={[styles.meta, { color: palette.muted }]}>Loading 700 verses…</Text>
      ) : !query.trim() ? (
        <View style={styles.discoverWrap}>
          {/* Landmark Verses Quick-Jump */}
          <View style={styles.sectionBlock}>
            <Text style={[styles.sectionEyebrow, { color: palette.accent }]}>
              Landmark Verses
            </Text>
            <View style={styles.chipRow}>
              {LANDMARK_VERSES.map((item) => (
                <Link
                  key={item.id}
                  href={`/verse/${item.id}`}
                  accessibilityRole="link"
                  style={[
                    styles.landmarkChip,
                    {
                      backgroundColor: palette.surface,
                      borderColor: palette.rule,
                    },
                  ]}
                >
                  <View style={styles.landmarkChipInner}>
                    <Text style={[styles.landmarkText, { color: palette.accent }]}>
                      {item.label}
                    </Text>
                  </View>
                </Link>
              ))}
            </View>
          </View>

          {/* Explore by Life Question */}
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <SparkIcon color={palette.gold} size={15} />
              <Text style={[styles.sectionEyebrow, { color: palette.gold }]}>
                Explore by Life Question
              </Text>
            </View>
            <Text style={[styles.sectionHint, { color: palette.muted }]}>
              Curated references to verified Bhagavad Gita verses (zero AI-generated text).
            </Text>

            {selectedConcern ? (
              <View
                style={[
                  styles.concernCard,
                  { backgroundColor: palette.featuredBg, borderColor: palette.rule },
                ]}
              >
                <SacredHalo size={172} style={styles.concernHalo} />
                <Text style={[styles.concernEyebrow, { color: palette.gold }]}>
                  CURATED VERSES
                </Text>
                <Text style={[styles.concernTitle, { color: palette.ink }]}>
                  {selectedConcern.title}
                </Text>

                <View style={styles.concernVerses}>
                  {selectedConcern.verses.map((entry) => {
                    const verse = verseById.get(entry.id);
                    const chTitle = verse
                      ? CHAPTERS_BY_NUMBER.get(verse.chapter)?.titleEn
                      : undefined;
                    return (
                      <Link
                        key={entry.id}
                        href={`/verse/${entry.id}`}
                        accessibilityRole="link"
                        style={[
                          styles.concernVerseLink,
                          {
                            backgroundColor: palette.surface,
                            borderColor: palette.rule,
                          },
                        ]}
                      >
                        <View style={styles.concernVerseInner}>
                          <View style={styles.resultHeader}>
                            <Text style={[styles.refText, { color: palette.accent }]}>
                              {`BG ${entry.id}`}
                            </Text>
                            {chTitle ? (
                              <Text style={[styles.matchTag, { color: palette.muted }]}>
                                {chTitle}
                              </Text>
                            ) : null}
                          </View>
                          <Text style={[styles.whyText, { color: palette.gold }]}>
                            {entry.why}
                          </Text>
                          {verse ? (
                            <Text style={[styles.resultEn, { color: palette.ink }]}>
                              {verse.translation_en}
                            </Text>
                          ) : null}
                        </View>
                      </Link>
                    );
                  })}
                </View>
              </View>
            ) : null}

            <View style={styles.chipRow}>
              {visibleConcerns.map((concern) => {
                const active = selectedConcernId === concern.id;
                return (
                  <Pressable
                    key={concern.id}
                    accessibilityRole="button"
                    {...(isWeb ? ({ "aria-pressed": active } as Record<string, boolean>) : {})}
                    onPress={() =>
                      setSelectedConcernId((prev) => (prev === concern.id ? null : concern.id))
                    }
                    style={[
                      styles.topicChip,
                      {
                        backgroundColor: active ? palette.pillBg : palette.surface,
                        borderColor: active ? palette.accent : palette.rule,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.topicText,
                        { color: active ? palette.accent : palette.ink },
                      ]}
                    >
                      {concern.title}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => setShowAllConcerns((prev) => !prev)}
              style={[
                styles.expandBtn,
                { borderColor: palette.rule, backgroundColor: palette.surface },
              ]}
            >
              <Text style={[styles.expandBtnText, { color: palette.muted }]}>
                {showAllConcerns ? "Show fewer questions" : `Show all ${concerns.length} questions`}
              </Text>
            </Pressable>
          </View>

          <Link
            href="/gitask"
            accessibilityRole="link"
            style={[
              styles.resultCard,
              { backgroundColor: palette.featuredBg, borderColor: palette.rule },
            ]}
          >
            <View style={styles.resultInner}>
              <Text style={[styles.refText, { color: palette.gold }]}>OFFLINE Q&A</Text>
              <Text style={[styles.resultEn, { color: palette.accent }]}>
                Ask any question in GitAsk →
              </Text>
            </View>
          </Link>
        </View>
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
            {results.map((item) => {
              const chTitle = CHAPTERS_BY_NUMBER.get(item.verse.chapter)?.titleEn;
              return (
                <Link
                  key={item.verse.id}
                  href={`/verse/${item.verse.id}`}
                  accessibilityRole="link"
                  style={[
                    styles.resultCard,
                    { backgroundColor: palette.surface, borderColor: palette.rule },
                  ]}
                >
                  <View style={styles.resultInner}>
                    <View style={styles.resultHeader}>
                      <Text style={[styles.refText, { color: palette.accent }]}>
                        {`BG ${item.verse.id}`}
                      </Text>
                      <Text style={[styles.matchTag, { color: palette.muted }]}>
                        {chTitle ? `${chTitle} · ${item.verse.speaker} said` : `${item.verse.speaker} said`}
                      </Text>
                    </View>
                    <Text style={[styles.resultEn, { color: palette.ink }]}>
                      {item.verse.translation_en}
                    </Text>
                  </View>
                </Link>
              );
            })}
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
  titleCol: {
    gap: 2,
    flex: 1,
  },
  eyebrow: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 0.9,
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
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 30,
    lineHeight: 34,
  },
  fieldGroup: {
    gap: 8,
    marginBottom: 18,
  },
  fieldLabel: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
  },
  inputWrap: {
    borderWidth: 1,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 50,
    paddingLeft: 16,
    paddingRight: 4,
  },
  input: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 12,
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 16,
  },
  clearBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  discoverWrap: {
    gap: 24,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionEyebrow: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 15,
    fontWeight: "600",
  },
  sectionHint: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    lineHeight: 19,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  landmarkChip: {
    borderWidth: 1,
    borderRadius: 999,
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  landmarkChipInner: {
    justifyContent: "center",
    alignItems: "center",
  },
  landmarkText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  topicChip: {
    borderWidth: 1,
    borderRadius: 999,
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  topicText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    fontWeight: "500",
  },
  expandBtn: {
    borderWidth: 1,
    borderRadius: 999,
    minHeight: 44,
    paddingHorizontal: 16,
    alignSelf: "flex-start",
    justifyContent: "center",
    alignItems: "center",
  },
  expandBtnText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    fontWeight: "500",
  },
  concernCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 12,
    marginTop: 4,
    overflow: "hidden",
    position: "relative",
  },
  concernHalo: {
    position: "absolute",
    right: -46,
    top: -46,
  },
  concernEyebrow: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 0.9,
  },
  concernTitle: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 22,
    lineHeight: 28,
  },
  concernVerses: {
    gap: 10,
  },
  concernVerseLink: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  concernVerseInner: {
    gap: 6,
    width: "100%",
  },
  whyText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "500",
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
    borderWidth: 1,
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
