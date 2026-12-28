import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  BackArrowIcon,
  ChevronIcon,
  HeartIcon,
  ShareIcon,
  SlidersIcon,
} from "../../components/Icons";
import { PageShell } from "../../components/PageShell";
import { formatEnglishWordMeanings } from "../../lib/english-wfw";
import { CHAPTERS_BY_NUMBER, getAdjacentVerseId, parseVerseId } from "../../lib/gita-catalog";
import { getBundledVerseSync, loadVerseById, loadWordForWordById } from "../../lib/gita-loader";
import { shareVerseCard } from "../../lib/share-card";
import { useAppState } from "../../lib/state";
import { FONT_FAMILIES, FONT_SCALE_MULTIPLIER, useTheme } from "../../lib/theme";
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

  const { state, toggleBookmark, markVerseRead, setLastReadVerseId, updateSettings } =
    useAppState();
  const isBookmarked = state.bookmarks.includes(id);

  const prevId = parsed ? getAdjacentVerseId(id, -1) : null;
  const nextId = parsed ? getAdjacentVerseId(id, 1) : null;

  const syncVerse = parsed ? (getBundledVerseSync(id) ?? null) : null;
  const [asyncState, setAsyncState] = useState<AsyncVerseState | null>(null);
  const [wfwState, setWfwState] = useState<AsyncWfwState | null>(null);
  const [showWordMeanings, setShowWordMeanings] = useState(true);
  const [showDisplayControls, setShowDisplayControls] = useState(false);

  useEffect(() => {
    if (!hasValidId) return;
    setLastReadVerseId(id);
    markVerseRead(id);
  }, [id, hasValidId, setLastReadVerseId, markVerseRead]);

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

  const englishMeanings = useMemo(() => {
    if (!wordForWord) return [];
    return formatEnglishWordMeanings(wordForWord);
  }, [wordForWord]);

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

  const scale = FONT_SCALE_MULTIPLIER[state.settings.fontScale];

  const verseNumbers = useMemo(() => {
    if (!chapterInfo) return [];
    return Array.from({ length: chapterInfo.verseCount }, (_, i) => i + 1);
  }, [chapterInfo]);

  if (!parsed || !chapterInfo) {
    return (
      <PageShell activeTab="home">
        <View style={styles.topBar}>
          <Link href="/" accessibilityRole="link" accessibilityLabel="Back to Chapters" style={styles.iconBtn}>
            <View style={styles.iconCenter}>
              <BackArrowIcon color={palette.ink} />
            </View>
          </Link>
          <Text accessibilityRole="header" style={[styles.topTitle, { color: palette.ink }]}>
            Verse not found
          </Text>
          <View style={styles.spacer} />
        </View>
        <Text style={[styles.body, { color: palette.muted }]}>
          {`Reference "${id}" is not part of the standard 700-verse Bhagavad Gita.`}
        </Text>
      </PageShell>
    );
  }

  return (
    <View style={[styles.screenRoot, { backgroundColor: palette.bg }]}>
      <PageShell activeTab="home" hideBottomBar>
        {/* Top Bar matching Reference Screenshot 4 */}
        <View style={styles.topBar}>
          <Link
            href={`/chapters/${parsed.chapter}`}
            accessibilityRole="link"
            accessibilityLabel={`Back to Chapter ${parsed.chapter}`}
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
            {`Chapter ${parsed.chapter} - ${chapterInfo.titleEn}`}
          </Text>
        </View>

        {/* Horizontal Verse Strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[styles.stripScroll, { flexGrow: 0, flexShrink: 0, height: 46, borderBottomColor: palette.rule }]}
          contentContainerStyle={styles.stripContent}
        >
          {verseNumbers.map((vNum) => {
            const active = vNum === parsed.verse;
            return (
              <Link
                key={vNum}
                href={`/verse/${parsed.chapter}.${vNum}`}
                accessibilityRole="link"
                accessibilityLabel={`Verse ${vNum}`}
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
                  {`Verse ${vNum}`}
                </Text>
              </Link>
            );
          })}
        </ScrollView>

        <View style={styles.bodyWrap} {...panResponder.panHandlers}>
          {errorMsg ? (
            <View style={[styles.featuredCard, { backgroundColor: palette.surface }]}>
              <Text style={[styles.body, { color: palette.ink }]}>{errorMsg}</Text>
            </View>
          ) : verse === null ? (
            <View style={[styles.featuredCard, { backgroundColor: palette.surface }]}>
              <Text style={[styles.metaMono, { color: palette.muted }]}>Loading verse…</Text>
            </View>
          ) : (
            <>
              {/* Featured English Verse Card */}
              <View style={[styles.featuredCard, { backgroundColor: palette.featuredBg }]}>
                <Text style={[styles.speakerEyebrow, { color: palette.accent }]}>
                  {`${verse.speaker} said · Chapter ${verse.chapter}, Verse ${verse.verse}`}
                </Text>
                <Text
                  selectable
                  style={[
                    styles.verseEnglish,
                    {
                      color: palette.ink,
                      fontSize: Math.round(22 * scale),
                      lineHeight: Math.round(33 * scale),
                    },
                  ]}
                >
                  {verse.translation_en}
                </Text>
              </View>

              {/* Collapsible English Word-by-Word Meanings Section */}
              <View style={styles.meaningsSection}>
                <Pressable
                  accessibilityRole="button"
                  {...(isWeb
                    ? ({ "aria-expanded": showWordMeanings } as Record<string, boolean>)
                    : {})}
                  onPress={() => setShowWordMeanings((prev) => !prev)}
                  style={styles.collapseHeader}
                >
                  <Text style={[styles.collapseTitle, { color: palette.accent }]}>
                    Word-by-word meaning
                  </Text>
                  <ChevronIcon
                    color={palette.accent}
                    direction={showWordMeanings ? "up" : "down"}
                    size={16}
                  />
                </Pressable>

                {showWordMeanings ? (
                  <View style={styles.meaningsBody}>
                    {englishMeanings.length > 0 ? (
                      <Text
                        selectable
                        style={[
                          styles.meaningsText,
                          {
                            color: palette.ink,
                            fontSize: Math.round(17 * scale),
                            lineHeight: Math.round(28 * scale),
                          },
                        ]}
                      >
                        {englishMeanings.join(" · ")}
                      </Text>
                    ) : (
                      <Text style={[styles.metaMono, { color: palette.muted }]}>
                        Loading word meanings…
                      </Text>
                    )}

                    <Text style={[styles.attribution, { color: palette.muted }]}>
                      Translation: Annie Besant, 4th ed. (1922, public domain). Word meanings:
                      Bhagavan Das (1905, public domain).
                    </Text>
                  </View>
                ) : null}
              </View>
            </>
          )}
        </View>
      </PageShell>

      {/* Floating Bottom Display Popover + Pill matching Reference Screenshot 4 */}
      <View
        style={[
          styles.floatingWrap,
          isWeb ? styles.floatingWrapWeb : undefined,
        ]}
        pointerEvents="box-none"
      >
        {showDisplayControls ? (
          <View
            style={[
              styles.popover,
              { backgroundColor: palette.surfaceElevated, borderColor: palette.rule },
            ]}
          >
            <View style={styles.popoverGroup}>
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
                      styles.popBtn,
                      {
                        backgroundColor: active ? palette.accent : "transparent",
                        borderColor: active ? palette.accent : palette.rule,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.popBtnText,
                        { color: active ? palette.onAccent : palette.ink },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={[styles.popDivider, { backgroundColor: palette.rule }]} />

            <View style={styles.popoverGroup}>
              {(["dark", "light"] as const).map((mode) => {
                const active =
                  state.settings.themePreference === mode ||
                  (state.settings.themePreference === "system" && mode === "dark");
                return (
                  <Pressable
                    key={mode}
                    accessibilityRole="button"
                    accessibilityLabel={mode === "dark" ? "Dark theme" : "Light theme"}
                    {...(isWeb ? ({ "aria-pressed": active } as Record<string, boolean>) : {})}
                    onPress={() => {
                      void updateSettings({ themePreference: mode });
                    }}
                    style={[
                      styles.popBtn,
                      {
                        backgroundColor: active ? palette.accent : "transparent",
                        borderColor: active ? palette.accent : palette.rule,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.popBtnText,
                        { color: active ? palette.onAccent : palette.ink },
                      ]}
                    >
                      {mode === "dark" ? "Dark" : "Light"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        <View
          style={[
            styles.floatingPill,
            { backgroundColor: palette.surfaceElevated, borderColor: palette.rule },
          ]}
          {...(isWeb
            ? ({ role: "navigation", "aria-label": "Verse actions" } as Record<string, string>)
            : {})}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Save verse"
            accessibilityState={isWeb ? undefined : { checked: isBookmarked }}
            {...(isWeb ? ({ "aria-pressed": isBookmarked } as Record<string, boolean>) : {})}
            onPress={() => toggleBookmark(id)}
            style={styles.pillBtn}
          >
            <HeartIcon color={palette.accent} filled={isBookmarked} size={20} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Share verse"
            disabled={verse === null}
            onPress={() => {
              if (!verse) return;
              void shareVerseCard({
                verse,
                eyebrow: `Chapter ${parsed.chapter} · ${chapterInfo.titleEn}`,
                dark: state.settings.themePreference !== "light",
              }).catch(() => {});
            }}
            style={[styles.pillBtn, verse === null ? { opacity: 0.45 } : undefined]}
          >
            <ShareIcon color={palette.accent} size={20} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Display options"
            {...(isWeb ? ({ "aria-expanded": showDisplayControls } as Record<string, boolean>) : {})}
            onPress={() => setShowDisplayControls((prev) => !prev)}
            style={styles.pillBtn}
          >
            <SlidersIcon color={palette.accent} size={20} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={prevId ? `Previous verse (${prevId})` : "Previous verse"}
            accessibilityState={{ disabled: prevId === null }}
            disabled={prevId === null}
            onPress={() => goToVerse(prevId)}
            style={[styles.pillBtn, prevId === null ? { opacity: 0.35 } : undefined]}
          >
            <ChevronIcon color={palette.accent} direction="left" size={18} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={nextId ? `Next verse (${nextId})` : "Next verse"}
            accessibilityState={{ disabled: nextId === null }}
            disabled={nextId === null}
            onPress={() => goToVerse(nextId)}
            style={[styles.pillBtn, nextId === null ? { opacity: 0.35 } : undefined]}
          >
            <ChevronIcon color={palette.accent} direction="right" size={18} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    minHeight: "100%",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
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
    fontSize: 18,
    fontWeight: "600",
  },
  stripScroll: {
    borderBottomWidth: 1,
    marginHorizontal: -16,
    paddingHorizontal: 16,
    marginBottom: 18,
  },
  stripContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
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
  bodyWrap: {
    gap: 22,
    paddingBottom: 24,
  },
  featuredCard: {
    borderRadius: 18,
    padding: 20,
    gap: 12,
  },
  speakerEyebrow: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 14,
    fontWeight: "600",
  },
  verseEnglish: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 22,
    lineHeight: 33,
  },
  meaningsSection: {
    gap: 12,
    paddingHorizontal: 2,
  },
  collapseHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
    alignSelf: "flex-start",
  },
  collapseTitle: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 16,
    fontWeight: "600",
  },
  meaningsBody: {
    gap: 18,
  },
  meaningsText: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 17,
    lineHeight: 28,
  },
  attribution: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 12,
    lineHeight: 18,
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
  floatingWrap: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
  },
  floatingWrapWeb: {
    position: "fixed" as "absolute",
    zIndex: 50,
  },
  popover: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 16,
    padding: 8,
    gap: 8,
  },
  popoverGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  popDivider: {
    width: 1,
    height: 28,
  },
  popBtn: {
    borderWidth: 1,
    borderRadius: 10,
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  popBtnText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    fontWeight: "600",
  },
  floatingPill: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
  },
  pillBtn: {
    width: 48,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
