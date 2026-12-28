import { Link } from "expo-router";
import { useMemo } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { CHAPTERS, parseVerseId } from "../lib/gita-catalog";
import { useAppState } from "../lib/state";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import { ChapterRing } from "./ChapterRing";
import { BookmarkIcon, CloseIcon, SearchIcon } from "./Icons";
import { PageShell } from "./PageShell";

export function ChaptersHome() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const { state, recoveredFromCorruption, dismissCorruptionNotice, dismissHomeBanner } =
    useAppState();

  const readByChapter = useMemo(() => {
    const counts = new Map<number, number>();
    for (const verseId of state.readVerses) {
      const parsed = parseVerseId(verseId);
      if (parsed) {
        counts.set(parsed.chapter, (counts.get(parsed.chapter) ?? 0) + 1);
      }
    }
    return counts;
  }, [state.readVerses]);

  const lastReadParsed = state.lastReadVerseId ? parseVerseId(state.lastReadVerseId) : null;

  return (
    <PageShell activeTab="home">
      {recoveredFromCorruption ? (
        <View
          style={[
            styles.noticeBanner,
            { backgroundColor: palette.surface, borderColor: palette.rule },
          ]}
        >
          <Text style={[styles.noticeText, { color: palette.ink }]}>
            Saved device data was corrupted and reset cleanly.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss notice"
            onPress={dismissCorruptionNotice}
            style={styles.iconBtn}
          >
            <CloseIcon color={palette.muted} size={18} />
          </Pressable>
        </View>
      ) : null}

      {/* Top Header matching Reference Screenshot 1 (no ads, no Remove Ads) */}
      <View style={styles.headerRow}>
        <Text
          accessibilityRole="header"
          style={[styles.heading, { color: palette.ink }]}
          {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
        >
          Chapters
        </Text>
        <View style={styles.headerActions}>
          <Link
            href="/search"
            accessibilityRole="link"
            accessibilityLabel="Search verses"
            style={styles.iconLink}
          >
            <View style={styles.iconBtn}>
              <SearchIcon color={palette.ink} size={22} />
            </View>
          </Link>
          <Link
            href="/saved"
            accessibilityRole="link"
            accessibilityLabel="Saved verses"
            style={styles.iconLink}
          >
            <View style={styles.iconBtn}>
              <BookmarkIcon
                color={palette.ink}
                size={21}
                filled={state.bookmarks.length > 0}
              />
            </View>
          </Link>
        </View>
      </View>

      {/* Dismissible Reading Plan Promo Card */}
      {!state.dismissedHomeBanner ? (
        <View style={[styles.promoCard, { backgroundColor: palette.surface }]}>
          <Link
            href="/daily"
            accessibilityRole="link"
            style={styles.promoLink}
          >
            <View style={styles.promoTextWrap}>
              <Text style={[styles.promoTitle, { color: palette.ink }]}>
                New: The Gita in 21 days
              </Text>
              <Text style={[styles.promoSub, { color: palette.muted }]}>
                3 verses a day · about 3 minutes
              </Text>
            </View>
          </Link>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss reading plan banner"
            onPress={dismissHomeBanner}
            style={styles.iconBtn}
          >
            <CloseIcon color={palette.muted} size={20} />
          </Pressable>
        </View>
      ) : null}

      {/* Subtle Resume Pill if a verse was previously opened */}
      {lastReadParsed && state.lastReadVerseId ? (
        <Link
          href={`/verse/${state.lastReadVerseId}`}
          accessibilityRole="link"
          style={[
            styles.resumePill,
            { backgroundColor: palette.featuredBg, borderColor: palette.rule },
          ]}
        >
          <Text style={[styles.resumeText, { color: palette.accent }]}>
            {`Continue reading · Chapter ${lastReadParsed.chapter}, Verse ${lastReadParsed.verse} →`}
          </Text>
        </Link>
      ) : null}

      {/* 18 Rounded Chapter Cards */}
      <View style={styles.list}>
        {CHAPTERS.map((ch) => {
          const readCount = readByChapter.get(ch.chapter) ?? 0;
          const progress = ch.verseCount > 0 ? readCount / ch.verseCount : 0;
          const countLabel = readCount > 0 ? `${readCount}/${ch.verseCount}` : `${ch.verseCount}`;
          const subtitle =
            readCount > 0
              ? `${readCount} of ${ch.verseCount} verses read`
              : `Chapter ${ch.chapter} · ${ch.verseCount} verses`;

          return (
            <Link
              key={ch.chapter}
              href={`/chapters/${ch.chapter}`}
              accessibilityRole="link"
              accessibilityLabel={
                isWeb ? undefined : `Chapter ${ch.chapter}: ${ch.titleEn}, ${countLabel} verses`
              }
              style={[styles.card, { backgroundColor: palette.surface }]}
            >
              <View style={styles.cardInner}>
                <ChapterRing chapter={ch.chapter} progress={progress} size={46} />
                <View style={styles.cardText}>
                  <Text style={[styles.cardTitle, { color: palette.ink }]}>{ch.titleEn}</Text>
                  <Text style={[styles.cardSubtitle, { color: palette.muted }]}>{subtitle}</Text>
                </View>
                <Text style={[styles.cardCount, { color: palette.muted }]}>{countLabel}</Text>
              </View>
            </Link>
          );
        })}
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  noticeBanner: {
    borderWidth: 1,
    borderRadius: 14,
    paddingLeft: 14,
    paddingRight: 4,
    paddingVertical: 6,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  noticeText: {
    flex: 1,
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 4,
    paddingBottom: 14,
  },
  heading: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 30,
    fontWeight: "600",
    letterSpacing: -0.4,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  iconLink: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  promoCard: {
    borderRadius: 16,
    paddingLeft: 18,
    paddingRight: 6,
    paddingVertical: 14,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  promoLink: {
    flex: 1,
    minHeight: 44,
    justifyContent: "center",
  },
  promoTextWrap: {
    gap: 3,
  },
  promoTitle: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 16,
    fontWeight: "600",
  },
  promoSub: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
  },
  resumePill: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 12,
    minHeight: 44,
    justifyContent: "center",
  },
  resumeText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 14,
    fontWeight: "500",
  },
  list: {
    gap: 10,
  },
  card: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    minHeight: 74,
    justifyContent: "center",
  },
  cardInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    width: "100%",
  },
  cardText: {
    flex: 1,
    gap: 3,
  },
  cardTitle: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "500",
  },
  cardSubtitle: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    lineHeight: 18,
  },
  cardCount: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    textAlign: "right",
    minWidth: 32,
  },
});
