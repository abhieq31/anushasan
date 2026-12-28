import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PanResponder, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { PageShell } from "../../components/PageShell";
import { VerseDisplay } from "../../components/VerseDisplay";
import copy from "../../data/copy.json";
import { CHAPTERS_BY_NUMBER, getAdjacentVerseId, parseVerseId } from "../../lib/gita-catalog";
import { getBundledVerseSync, loadVerseById } from "../../lib/gita-loader";
import { FONT_FAMILIES, useTheme } from "../../lib/theme";
import type { GitaVerse } from "../../lib/types";

interface AsyncVerseState {
  id: string;
  verse: GitaVerse | null;
  error: string | null;
}

export default function VerseReaderScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === "string" ? params.id : "";
  const parsed = parseVerseId(id);
  const chapterInfo = parsed ? CHAPTERS_BY_NUMBER.get(parsed.chapter) : undefined;

  const prevId = parsed ? getAdjacentVerseId(id, -1) : null;
  const nextId = parsed ? getAdjacentVerseId(id, 1) : null;

  const syncVerse = parsed ? (getBundledVerseSync(id) ?? null) : null;
  const [asyncState, setAsyncState] = useState<AsyncVerseState | null>(null);

  useEffect(() => {
    if (!parsed || syncVerse !== null) {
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
  }, [id, parsed, syncVerse]);

  const currentAsync = asyncState?.id === id ? asyncState : null;
  const verse = syncVerse ?? currentAsync?.verse ?? null;
  const errorMsg = currentAsync?.error ?? null;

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
            <VerseDisplay verse={verse} showSource />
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
    marginBottom: 24,
  },
  verseWrap: {
    marginTop: 4,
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
