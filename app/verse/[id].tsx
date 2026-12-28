import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PanResponder, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { PageShell } from "../../components/PageShell";
import { VerseDisplay } from "../../components/VerseDisplay";
import copy from "../../data/copy.json";
import { CHAPTERS_BY_NUMBER, getAdjacentVerseId, parseVerseId } from "../../lib/gita-catalog";
import { getBundledVerseSync, loadVerseById, loadWordForWordById } from "../../lib/gita-loader";
import { shareVerseCard } from "../../lib/share-card";
import { useAppState } from "../../lib/state";
import { FONT_FAMILIES, useTheme } from "../../lib/theme";
import type { FontScale, GitaVerse } from "../../lib/types";

interface AsyncVerseState {
  id: string;
  verse: GitaVerse | null;
  error: string | null;
}

interface AsyncWfwState {
  id: string;
  gloss: string | null;
}

const FONT_OPTIONS: readonly { key: FontScale; label: string; aria: string }[] = [
  { key: "sm", label: "A-", aria: "A- small font" },
  { key: "md", label: "A", aria: "A standard font" },
  { key: "lg", label: "A+", aria: "A+ large font" },
];

export default function VerseReaderScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === "string" ? params.id : "";
  const parsed = useMemo(() => parseVerseId(id), [id]);
  const hasValidId = parsed !== null;
  const chapterInfo = parsed ? CHAPTERS_BY_NUMBER.get(parsed.chapter) : undefined;

  const { state, toggleBookmark, setLastReadVerseId, updateSettings } = useAppState();
  const isBookmarked = state.bookmarks.includes(id);

  const prevId = parsed ? getAdjacentVerseId(id, -1) : null;
  const nextId = parsed ? getAdjacentVerseId(id, 1) : null;

  const syncVerse = parsed ? (getBundledVerseSync(id) ?? null) : null;
  const [asyncState, setAsyncState] = useState<AsyncVerseState | null>(null);
  const [wfwState, setWfwState] = useState<AsyncWfwState | null>(null);

  useEffect(() => {
    if (!hasValidId) return;
    setLastReadVerseId(id);
  }, [id, hasValidId, setLastReadVerseId]);

  useEffect(() => {
    if (!hasValidId || syncVerse !== null) {
      return;
    }
    let active = true;
    loadVerseById(id)
      .then((found) => {
        if (!active) return;
        setAsyncState(
          found
            ? { id, verse: found, error: null }
            : { id, verse: null, error: `Verse ${id} not found.` }
        );
      })
      .catch((err: unknown) => {
        if (active) {
          setAsyncState({
            id,
            verse: null,
            error: err instanceof Error ? err.message : "Failed to load verse.",
          });
        }
      });
    return () => {
      active = false;
    };
  }, [id, hasValidId, syncVerse]);

  useEffect(() => {
    if (!hasValidId) return;
    let active = true;
    loadWordForWordById(id)
      .then((gloss) => {
        if (active) {
          setWfwState({ id, gloss });
        }
      })
      .catch(() => {
        if (active) {
          setWfwState({ id, gloss: null });
        }
      });
    return () => {
      active = false;
    };
  }, [id, hasValidId]);

  const currentAsync = asyncState?.id === id ? asyncState : null;
  const verse = syncVerse ?? currentAsync?.verse ?? null;
  const errorMsg = currentAsync?.error ?? null;
  const wordForWord = wfwState?.id === id ? wfwState.gloss : null;

  const goToVerse = useCallback(
    (targetId: string | null) => {
      if (targetId !== null) {
        router.replace(`/verse/${targetId}`);
      }
    },
    [router]
  );

  // Keyboard arrow navigation on web
  useEffect(() => {
    if (!isWeb || typeof window === "undefined") {
      return;
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (event.key === "ArrowLeft" && prevId) {
        event.preventDefault();
        goToVerse(prevId);
      } else if (event.key === "ArrowRight" && nextId) {
        event.preventDefault();
        goToVerse(nextId);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isWeb, prevId, nextId, goToVerse]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          Math.abs(gesture.dx) > 20 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5,
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dx < -50 && nextId) {
            goToVerse(nextId);
          } else if (gesture.dx > 50 && prevId) {
            goToVerse(prevId);
          }
        },
      }),
    [goToVerse, nextId, prevId]
  );

  if (!parsed || !chapterInfo) {
    return (
      <PageShell>
        <View style={[styles.topBand, { borderBottomColor: palette.rule }]}>
          <Link href="/chapters" style={[styles.topLink, { color: palette.accent }]}>
            {`← ${copy.headings.chapters}`}
          </Link>
        </View>
        <Text accessibilityRole="header" style={[styles.chapterTitle, { color: palette.ink }]}>
          Verse not found
        </Text>
        <Text style={[styles.body, { color: palette.muted }]}>
          {`Reference "${id}" is not part of the standard 700-verse Bhagavad Gita.`}
        </Text>
      </PageShell>
    );
  }

  const chPadded = String(parsed.chapter).padStart(2, "0");

  return (
    <PageShell>
      <View
        style={[styles.topBand, { borderBottomColor: palette.rule }]}
        {...(isWeb ? ({ role: "navigation", "aria-label": "Breadcrumb" } as Record<string, string>) : {})}
      >
        <Link
          href={`/chapters/${parsed.chapter}`}
          style={[styles.topLink, { color: palette.accent }]}
          accessibilityRole="link"
          accessibilityLabel={`Back to Chapter ${chPadded}`}
        >
          {`← Chapter ${chPadded}`}
        </Link>
        <Link
          href="/"
          style={[styles.topLink, { color: palette.muted }]}
          accessibilityRole="link"
          accessibilityLabel={copy.headings.orderOfTheDay}
        >
          {copy.headings.orderOfTheDay}
        </Link>
      </View>

      <View style={styles.content} {...panResponder.panHandlers}>
        <Text
          accessibilityRole="header"
          style={[styles.locationHeading, { color: palette.accent }]}
          {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
        >
          {`CHAPTER ${chPadded} · VERSE ${parsed.verse} OF ${chapterInfo.verseCount}`}
        </Text>
        <Text style={[styles.chapterTitle, { color: palette.muted }]}>
          {chapterInfo.titleEn}
        </Text>

        {/* Reader Toolbar */}
        <View style={[styles.toolbar, { borderTopColor: palette.rule, borderBottomColor: palette.rule }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={isWeb ? undefined : { checked: isBookmarked }}
            {...(isWeb ? ({ "aria-pressed": isBookmarked } as Record<string, boolean>) : {})}
            onPress={() => toggleBookmark(id)}
            style={[
              styles.toolButton,
              {
                borderColor: isBookmarked ? palette.accent : palette.rule,
                backgroundColor: isBookmarked ? palette.accent : "transparent",
              },
            ]}
          >
            <Text
              style={[
                styles.toolButtonText,
                { color: isBookmarked ? palette.onAccent : palette.ink },
              ]}
            >
              {isBookmarked ? "Saved" : "Save"}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityState={isWeb ? undefined : { checked: state.settings.showSanskrit }}
            {...(isWeb
              ? ({ "aria-pressed": state.settings.showSanskrit } as Record<string, boolean>)
              : {})}
            onPress={() => {
              void updateSettings({ showSanskrit: !state.settings.showSanskrit });
            }}
            style={[
              styles.toolButton,
              {
                borderColor: state.settings.showSanskrit ? palette.accent : palette.rule,
                backgroundColor: state.settings.showSanskrit ? palette.surface : "transparent",
              },
            ]}
          >
            <Text style={[styles.toolButtonText, { color: palette.ink }]}>Devanagari</Text>
          </Pressable>

          {verse ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void shareVerseCard({
                  verse,
                  eyebrow: `Chapter ${chPadded} · ${chapterInfo.titleEn}`,
                  dark:
                    state.settings.themePreference === "dark" ||
                    (isWeb &&
                      typeof window !== "undefined" &&
                      state.settings.themePreference === "system" &&
                      window.matchMedia("(prefers-color-scheme: dark)").matches),
                }).catch(() => {});
              }}
              style={[styles.toolButton, { borderColor: palette.rule }]}
            >
              <Text style={[styles.toolButtonText, { color: palette.ink }]}>Share</Text>
            </Pressable>
          ) : null}

          <View style={styles.fontGroup}>
            {FONT_OPTIONS.map((opt) => {
              const active = state.settings.fontScale === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  accessibilityRole="button"
                  accessibilityLabel={opt.aria}
                  {...(isWeb ? ({ "aria-pressed": active } as Record<string, boolean>) : {})}
                  onPress={() => {
                    void updateSettings({ fontScale: opt.key });
                  }}
                  style={[
                    styles.fontButton,
                    {
                      borderColor: active ? palette.accent : palette.rule,
                      backgroundColor: active ? palette.accent : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.toolButtonText,
                      { color: active ? palette.onAccent : palette.ink },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {errorMsg ? (
          <View style={styles.statusWrap}>
            <Text style={[styles.body, { color: palette.ink }]}>{errorMsg}</Text>
          </View>
        ) : verse === null ? (
          <View style={styles.statusWrap}>
            <Text style={[styles.metaMono, { color: palette.muted }]}>Loading verse…</Text>
          </View>
        ) : (
          <View style={styles.verseWrap}>
            <VerseDisplay
              verse={verse}
              showSpeaker
              showSource
              showSanskrit={state.settings.showSanskrit}
              showTransliteration={state.settings.showTransliteration}
              fontScale={state.settings.fontScale}
            />

            {wordForWord ? (
              <View style={[styles.wfwSection, { borderTopColor: palette.rule }]}>
                <Text
                  accessibilityRole="header"
                  style={[styles.wfwLabel, { color: palette.muted }]}
                  {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
                >
                  WORD-FOR-WORD · BHAGAVAN DAS (1905)
                </Text>
                <Text selectable style={[styles.wfwText, { color: palette.ink }]}>
                  {wordForWord}
                </Text>
              </View>
            ) : null}
          </View>
        )}
      </View>

      <View
        style={[styles.pagerRow, { borderTopColor: palette.rule }]}
        {...(isWeb ? ({ role: "navigation", "aria-label": "Verse navigation" } as Record<string, string>) : {})}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={prevId ? `Prev (${prevId})` : "Prev"}
          accessibilityState={{ disabled: prevId === null }}
          disabled={prevId === null}
          onPress={() => goToVerse(prevId)}
          style={[
            styles.pagerButton,
            {
              borderColor: prevId ? palette.accent : palette.rule,
              opacity: prevId ? 1 : 0.45,
            },
          ]}
        >
          <Text
            style={[
              styles.pagerButtonText,
              { color: prevId ? palette.accent : palette.muted },
            ]}
          >
            {prevId ? `← Prev (${prevId})` : "← Prev"}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={nextId ? `Next (${nextId})` : "Next"}
          accessibilityState={{ disabled: nextId === null }}
          disabled={nextId === null}
          onPress={() => goToVerse(nextId)}
          style={[
            styles.pagerButton,
            {
              borderColor: nextId ? palette.accent : palette.rule,
              opacity: nextId ? 1 : 0.45,
            },
          ]}
        >
          <Text
            style={[
              styles.pagerButtonText,
              { color: nextId ? palette.accent : palette.muted },
            ]}
          >
            {nextId ? `Next (${nextId}) →` : "Next →"}
          </Text>
        </Pressable>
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
  topLink: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    minHeight: 44,
    paddingVertical: 12,
  },
  content: {
    paddingTop: 28,
    paddingBottom: 32,
  },
  locationHeading: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    letterSpacing: 1.1,
    marginBottom: 6,
  },
  chapterTitle: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 20,
    lineHeight: 28,
    marginBottom: 18,
  },
  toolbar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginBottom: 24,
  },
  toolButton: {
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  toolButtonText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  fontGroup: {
    flexDirection: "row",
    gap: 6,
    marginLeft: "auto",
  },
  fontButton: {
    borderWidth: 1,
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  verseWrap: {
    marginTop: 4,
    gap: 24,
  },
  wfwSection: {
    borderTopWidth: 1,
    paddingTop: 18,
    gap: 10,
  },
  wfwLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 1.1,
  },
  wfwText: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 15,
    lineHeight: 25,
  },
  statusWrap: {
    paddingVertical: 24,
  },
  body: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 17,
    lineHeight: 26,
  },
  metaMono: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  pagerRow: {
    borderTopWidth: 1,
    paddingTop: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  pagerButton: {
    borderWidth: 1,
    minHeight: 48,
    minWidth: 132,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  pagerButtonText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
  },
});
