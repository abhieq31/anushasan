import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  BackArrowIcon,
  ChevronIcon,
  FocusIcon,
  HeartIcon,
  ShareIcon,
  SlidersIcon,
} from "../../components/Icons";
import { PageShell } from "../../components/PageShell";
import { SacredHalo } from "../../components/SacredHalo";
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
  const insets = useSafeAreaInsets();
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
  const [focusMode, setFocusMode] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const verseStripRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string): void => {
    setToastMsg(message);
    if (toastTimerRef.current !== null) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const scrollToActiveVerse = useCallback((): void => {
    if (!parsed) return;
    verseStripRef.current?.scrollTo({
      x: Math.max(0, (parsed.verse - 1) * 82 - 100),
      animated: false,
    });
  }, [parsed]);

  useEffect(() => {
    scrollToActiveVerse();
  }, [scrollToActiveVerse, focusMode]);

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

  // Keyboard arrow navigation & Escape to exit Focus mode on web
  useEffect(() => {
    if (!isWeb || typeof window === "undefined") {
      return;
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (event.key === "Escape") {
        setFocusMode(false);
        setShowDisplayControls(false);
      } else if (event.key === "ArrowLeft" && prevId) {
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

  const chapterPositionPct = Math.min(100, (parsed.verse / chapterInfo.verseCount) * 100);

  return (
    <View style={[styles.screenRoot, { backgroundColor: palette.bg }]}>
      <PageShell activeTab="home" hideBottomBar>
        {!focusMode ? (
          <>
            {/* Top Bar */}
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
              ref={verseStripRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              onLayout={scrollToActiveVerse}
              style={[
                styles.stripScroll,
                { flexGrow: 0, flexShrink: 0, height: 46, borderBottomColor: palette.rule },
              ]}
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
                    {...(isWeb && active
                      ? ({ "aria-current": "page" } as Record<string, string>)
                      : {})}
                    style={[
                      styles.stripTab,
                      {
                        borderBottomColor: active ? palette.accent : "transparent",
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
          </>
        ) : null}

        <View
          style={[styles.bodyWrap, focusMode ? styles.bodyWrapFocus : undefined]}
          {...panResponder.panHandlers}
        >
          {errorMsg ? (
            <View
              style={[
                styles.featuredCard,
                { backgroundColor: palette.surface, borderColor: palette.rule },
              ]}
            >
              <Text style={[styles.body, { color: palette.ink }]}>{errorMsg}</Text>
            </View>
          ) : verse === null ? (
            <View
              style={[
                styles.featuredCard,
                { backgroundColor: palette.surface, borderColor: palette.rule },
              ]}
            >
              <Text style={[styles.metaMono, { color: palette.muted }]}>Loading verse…</Text>
            </View>
          ) : (
            <>
              {/* Chapter Position Hairline */}
              <View style={[styles.positionTrack, { backgroundColor: palette.pillBg }]}>
                <View
                  style={[
                    styles.positionFill,
                    { width: `${chapterPositionPct}%`, backgroundColor: palette.accent },
                  ]}
                />
              </View>

              {/* Featured Sanctuary Verse Card */}
              <View
                style={[
                  styles.featuredCard,
                  focusMode ? styles.featuredCardFocus : undefined,
                  { backgroundColor: palette.featuredBg, borderColor: palette.rule },
                ]}
              >
                <SacredHalo
                  size={focusMode ? 260 : 204}
                  style={focusMode ? styles.haloFocus : styles.haloNormal}
                />
                <Text
                  style={[
                    styles.speakerEyebrow,
                    { color: palette.accent },
                  ]}
                >
                  {`${verse.speaker} said · Chapter ${verse.chapter}, Verse ${verse.verse}`}
                </Text>
                <Text
                  selectable
                  style={[
                    styles.verseEnglish,
                    {
                      color: palette.ink,
                      fontSize: Math.round((focusMode ? 25 : 22) * scale),
                      lineHeight: Math.round((focusMode ? 39 : 34) * scale),
                    },
                  ]}
                >
                  {verse.translation_en}
                </Text>
                {focusMode ? (
                  <Text style={[styles.focusHint, { color: palette.muted }]}>
                    {`${chapterInfo.titleEn} · Press focus icon or Esc to exit`}
                  </Text>
                ) : null}
              </View>

              {/* Collapsible English Word-by-Word Lexicon Chips */}
              {!focusMode ? (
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
                        <View style={styles.lexiconGrid}>
                          {englishMeanings.map((meaning, idx) => (
                            <View
                              key={`${idx}-${meaning}`}
                              style={[
                                styles.lexiconChip,
                                {
                                  backgroundColor: palette.surface,
                                  borderColor: palette.rule,
                                },
                              ]}
                            >
                              <Text style={[styles.lexiconIndex, { color: palette.muted }]}>
                                {String(idx + 1)}
                              </Text>
                              <Text
                                selectable
                                style={[
                                  styles.lexiconWord,
                                  {
                                    color: palette.ink,
                                    fontSize: Math.round(16 * scale),
                                    lineHeight: Math.round(22 * scale),
                                  },
                                ]}
                              >
                                {meaning}
                              </Text>
                            </View>
                          ))}
                        </View>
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
              ) : null}
            </>
          )}
        </View>
      </PageShell>

      {/* Floating Bottom Toast, Display Popover + Pill */}
      <View
        style={[
          styles.floatingWrap,
          isWeb ? styles.floatingWrapWeb : undefined,
          { bottom: isWeb ? 20 : Math.max(20, insets.bottom + 12) },
        ]}
        pointerEvents="box-none"
      >
        {toastMsg ? (
          <View
            pointerEvents="none"
            style={[
              styles.toastPill,
              { backgroundColor: palette.surfaceElevated, borderColor: palette.rule },
            ]}
          >
            <Text style={[styles.toastText, { color: palette.ink }]}>{toastMsg}</Text>
          </View>
        ) : null}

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
            onPress={() => {
              const wasSaved = isBookmarked;
              toggleBookmark(id);
              showToast(wasSaved ? "Removed from saved" : "Saved to bookmarks");
            }}
            style={styles.pillBtn}
          >
            <HeartIcon
              color={isBookmarked ? palette.gold : palette.accent}
              filled={isBookmarked}
              size={20}
            />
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
              })
                .then(() => {
                  showToast("Share card ready");
                })
                .catch(() => {});
            }}
            style={[styles.pillBtn, verse === null ? { opacity: 0.45 } : undefined]}
          >
            <ShareIcon color={palette.accent} size={20} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Display options"
            {...(isWeb
              ? ({ "aria-expanded": showDisplayControls } as Record<string, boolean>)
              : {})}
            onPress={() => setShowDisplayControls((prev) => !prev)}
            style={styles.pillBtn}
          >
            <SlidersIcon color={palette.accent} size={20} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Focus mode"
            accessibilityState={isWeb ? undefined : { checked: focusMode }}
            {...(isWeb ? ({ "aria-pressed": focusMode } as Record<string, boolean>) : {})}
            onPress={() => setFocusMode((prev) => !prev)}
            style={styles.pillBtn}
          >
            <FocusIcon
              color={focusMode ? palette.gold : palette.accent}
              active={focusMode}
              size={20}
            />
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
    marginBottom: 16,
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
    gap: 18,
    paddingBottom: 24,
  },
  bodyWrapFocus: {
    paddingTop: 52,
    gap: 16,
  },
  positionTrack: {
    height: 3,
    borderRadius: 999,
    overflow: "hidden",
    width: "100%",
  },
  positionFill: {
    height: "100%",
    borderRadius: 999,
  },
  featuredCard: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 22,
    gap: 14,
    overflow: "hidden",
    position: "relative",
  },
  featuredCardFocus: {
    paddingVertical: 34,
    paddingHorizontal: 26,
    gap: 20,
  },
  haloNormal: {
    position: "absolute",
    right: -52,
    top: -54,
  },
  haloFocus: {
    position: "absolute",
    right: -68,
    top: -68,
  },
  speakerEyebrow: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  verseEnglish: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 22,
    lineHeight: 34,
  },
  focusHint: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    marginTop: 6,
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
    fontSize: 15,
    fontWeight: "600",
  },
  meaningsBody: {
    gap: 16,
  },
  lexiconGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  lexiconChip: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 7,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  lexiconIndex: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
  },
  lexiconWord: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 22,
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
  toastPill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  toastText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    fontWeight: "600",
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
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 2,
  },
  pillBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
