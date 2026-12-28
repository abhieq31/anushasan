import { Link } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { PageShell } from "../components/PageShell";
import { VerseDisplay } from "../components/VerseDisplay";
import chaptersJson from "../data/chapters.json";
import copy from "../data/copy.json";
import concernsJson from "../data/sandesh-concerns.json";
import { loadAllVerses, loadWordForWordMap } from "../lib/gita-loader";
import {
  buildSandeshIndex,
  querySandesh,
  type SandeshConcern,
  type SandeshResult,
} from "../lib/sandesh";
import { loadSandeshEmbedder, type SandeshEmbedderHandle } from "../lib/sandesh-embedder";
import { useAppState } from "../lib/state";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import type { ChapterInfo, GitaVerse } from "../lib/types";

const CONCERNS = concernsJson as SandeshConcern[];
const CHAPTERS = chaptersJson as ChapterInfo[];
const QUICK_CONCERNS: readonly SandeshConcern[] = CONCERNS.slice(0, 8);

export default function SandeshScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const { state, toggleBookmark } = useAppState();

  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [verses, setVerses] = useState<readonly GitaVerse[] | null>(null);
  const [wfwMap, setWfwMap] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState<string | null>(null);

  const [embedder, setEmbedder] = useState<SandeshEmbedderHandle | null>(null);
  const [modelStatus, setModelStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [modelMessage, setModelMessage] = useState<string | null>(null);
  const [hybridResults, setHybridResults] = useState<{
    query: string;
    items: SandeshResult[];
  } | null>(null);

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
        setLoadError(err instanceof Error ? err.message : "Could not load Gita index.");
      });
    return () => {
      active = false;
    };
  }, []);

  const index = useMemo(() => {
    if (!verses) return null;
    return buildSandeshIndex(verses, CHAPTERS, wfwMap, CONCERNS);
  }, [verses, wfwMap]);

  const bm25Results = useMemo(() => {
    if (!index || !submittedQuery.trim()) return [];
    return querySandesh(submittedQuery, index, 3, null);
  }, [index, submittedQuery]);

  useEffect(() => {
    if (!embedder || !embedder.available || !embedder.embeddingsI8 || !index) {
      return;
    }
    const q = submittedQuery.trim();
    if (!q) return;
    let active = true;
    void embedder
      .embed(q)
      .then((queryVec) => {
        if (!active || !embedder.embeddingsI8) return;
        const items = querySandesh(q, index, 3, {
          queryVec,
          embeddingsI8: embedder.embeddingsI8,
          dim: embedder.dim,
        });
        setHybridResults({ query: q, items });
      })
      .catch(() => {
        // Keep BM25 results if local vector inference fails.
      });
    return () => {
      active = false;
    };
  }, [embedder, index, submittedQuery]);

  const handleLoadSemantic = (): void => {
    if (modelStatus === "loading" || modelStatus === "ready") return;
    setModelStatus("loading");
    setModelMessage("Loading on-device model (TaylorAI/bge-micro-v2, ~17 MB)…");
    void loadSandeshEmbedder()
      .then((handle) => {
        if (!handle.available) {
          setModelStatus("error");
          setModelMessage("Semantic model is web-only; using offline BM25 + concern map.");
          return;
        }
        setEmbedder(handle);
        setModelStatus("ready");
        setModelMessage("Semantic hybrid mode active (100% on-device).");
      })
      .catch((err: unknown) => {
        setModelStatus("error");
        setModelMessage(
          err instanceof Error ? err.message : "Could not load semantic model; BM25 stays active."
        );
      });
  };

  const handleSubmit = (nextText?: string): void => {
    const q = (nextText ?? query).trim();
    if (nextText !== undefined) {
      setQuery(nextText);
    }
    setSubmittedQuery(q);
  };

  const activeResults =
    hybridResults && hybridResults.query === submittedQuery.trim()
      ? hybridResults.items
      : bm25Results;
  const activeMode =
    hybridResults && hybridResults.query === submittedQuery.trim()
      ? "Hybrid (BM25 + concern map + bge-micro-v2)"
      : "Offline BM25 + 40-concern map";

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
        Gita Sandesh
      </Text>
      <Text style={[styles.subtitle, { color: palette.muted }]}>
        Describe a concern to retrieve 3 grounded verses on-device. No API keys, no generated text.
      </Text>

      <View style={styles.formBlock}>
        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: palette.muted }]}>Your concern</Text>
          <TextInput
            accessibilityLabel="Your concern"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => handleSubmit()}
            placeholder="e.g. I keep postponing hard decisions"
            placeholderTextColor={palette.muted}
            style={[
              styles.input,
              { borderColor: palette.rule, backgroundColor: palette.surface, color: palette.ink },
            ]}
          />
        </View>

        <View style={styles.buttonRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => handleSubmit()}
            style={[
              styles.primaryButton,
              { borderColor: palette.accent, backgroundColor: palette.accent },
            ]}
          >
            <Text style={[styles.primaryButtonText, { color: palette.onAccent }]}>Find verses</Text>
          </Pressable>

          {isWeb ? (
            <Pressable
              accessibilityRole="button"
              disabled={modelStatus === "loading" || modelStatus === "ready"}
              onPress={handleLoadSemantic}
              style={[
                styles.secondaryButton,
                {
                  borderColor: modelStatus === "ready" ? palette.accent : palette.rule,
                  opacity: modelStatus === "loading" ? 0.6 : 1,
                },
              ]}
            >
              <Text style={[styles.secondaryButtonText, { color: palette.accent }]}>
                {modelStatus === "ready"
                  ? "Semantic model ready"
                  : modelStatus === "loading"
                    ? "Loading model…"
                    : "Load semantic model (~17 MB)"}
              </Text>
            </Pressable>
          ) : null}
        </View>

        {modelMessage ? (
          <Text style={[styles.metaMono, { color: palette.muted }]}>{modelMessage}</Text>
        ) : null}
      </View>

      <View style={styles.chipsSection}>
        <Text style={[styles.sectionLabel, { color: palette.muted }]}>COMMON CONCERNS</Text>
        <View style={styles.chipRow}>
          {QUICK_CONCERNS.map((c) => (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              onPress={() => handleSubmit(c.title)}
              style={[
                styles.chip,
                { borderColor: palette.rule, backgroundColor: palette.surface },
              ]}
            >
              <Text style={[styles.chipText, { color: palette.ink }]}>{c.title}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {loadError ? (
        <Text style={[styles.metaMono, { color: palette.ink }]}>{loadError}</Text>
      ) : index === null ? (
        <Text style={[styles.metaMono, { color: palette.muted }]}>Loading 700-verse index…</Text>
      ) : !submittedQuery.trim() ? (
        <Text style={[styles.metaMono, { color: palette.muted }]}>
          {`${CONCERNS.length} curated concerns and 700 verses indexed locally.`}
        </Text>
      ) : activeResults.length === 0 ? (
        <Text style={[styles.body, { color: palette.muted }]}>
          {`No close match found for "${submittedQuery}". Try plain words like duty, anger, fear, or focus.`}
        </Text>
      ) : (
        <View style={styles.resultsWrap}>
          <Text style={[styles.metaMono, { color: palette.muted }]}>{`Mode: ${activeMode}`}</Text>
          {activeResults.map((item, idx) => {
            const isBookmarked = state.bookmarks.includes(item.verse.id);
            return (
              <View
                key={item.verse.id}
                style={[styles.card, { borderTopColor: palette.rule }]}
              >
                <View style={styles.cardTop}>
                  <Text style={[styles.rankLabel, { color: palette.accent }]}>
                    {`0${idx + 1} · BG ${item.verse.id}`}
                  </Text>
                  <View style={styles.cardActions}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={
                        isBookmarked
                          ? `Saved BG ${item.verse.id}`
                          : `Save BG ${item.verse.id}`
                      }
                      {...(isWeb ? ({ "aria-pressed": isBookmarked } as Record<string, boolean>) : {})}
                      onPress={() => toggleBookmark(item.verse.id)}
                      style={[
                        styles.saveButton,
                        {
                          borderColor: isBookmarked ? palette.accent : palette.rule,
                          backgroundColor: isBookmarked ? palette.accent : "transparent",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.saveButtonText,
                          { color: isBookmarked ? palette.onAccent : palette.ink },
                        ]}
                      >
                        {isBookmarked ? "Saved" : "Save"}
                      </Text>
                    </Pressable>
                    <Link
                      href={`/verse/${item.verse.id}`}
                      accessibilityRole="link"
                      style={[styles.readLink, { color: palette.accent }]}
                    >
                      Read →
                    </Link>
                  </View>
                </View>

                <Text style={[styles.whyText, { color: palette.ink }]}>
                  <Text style={[styles.whyKey, { color: palette.muted }]}>{"Why: "}</Text>
                  {item.why}
                </Text>

                <VerseDisplay
                  verse={item.verse}
                  showSpeaker
                  showSanskrit={state.settings.showSanskrit}
                  showTransliteration={state.settings.showTransliteration}
                  fontScale={state.settings.fontScale}
                />
              </View>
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
  subtitle: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  formBlock: {
    gap: 12,
    marginBottom: 22,
  },
  fieldGroup: {
    gap: 6,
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
  buttonRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    alignItems: "center",
  },
  primaryButton: {
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  primaryButtonText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
  },
  secondaryButton: {
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  secondaryButtonText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  chipsSection: {
    gap: 10,
    marginBottom: 24,
  },
  sectionLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 1.1,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  chipText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
  },
  resultsWrap: {
    gap: 18,
  },
  card: {
    borderTopWidth: 1,
    paddingTop: 18,
    gap: 14,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  rankLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    letterSpacing: 0.6,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  saveButton: {
    borderWidth: 1,
    minHeight: 44,
    minWidth: 64,
    paddingHorizontal: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  saveButtonText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  readLink: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    minHeight: 44,
    paddingVertical: 12,
    paddingLeft: 8,
  },
  whyText: {
    fontFamily: FONT_FAMILIES.serifItalic,
    fontSize: 16,
    lineHeight: 24,
  },
  whyKey: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    fontStyle: "normal",
  },
  metaMono: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  body: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 26,
  },
});
