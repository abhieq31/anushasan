import { Link } from "expo-router";
import { useMemo } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { CHAPTERS, parseVerseId } from "../lib/gita-catalog";
import { useAppState } from "../lib/state";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import { ChapterRing } from "./ChapterRing";
import { BookmarkIcon, CloseIcon, SearchIcon, SparkIcon, ThemeIcon } from "./Icons";
import { PageShell } from "./PageShell";
import { SacredHalo } from "./SacredHalo";

export function ChaptersHome() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const {
    state,
    recoveredFromCorruption,
    dismissCorruptionNotice,
    dismissHomeBanner,
    updateSettings,
  } = useAppState();

  const { readByChapter, completedChapters } = useMemo(() => {
    const counts = new Map<number, number>();
    for (const verseId of state.readVerses) {
      const parsed = parseVerseId(verseId);
      if (parsed) {
        counts.set(parsed.chapter, (counts.get(parsed.chapter) ?? 0) + 1);
      }
    }
    let completed = 0;
    for (const ch of CHAPTERS) {
      if ((counts.get(ch.chapter) ?? 0) >= ch.verseCount) {
        completed += 1;
      }
    }
    return { readByChapter: counts, completedChapters: completed };
  }, [state.readVerses]);

  const totalRead = Math.min(700, state.readVerses.length);
  const overallPct = Math.min(100, (totalRead / 700) * 100);
  const lastReadParsed = state.lastReadVerseId ? parseVerseId(state.lastReadVerseId) : null;
  const currentMode = state.settings.themePreference === "light" ? "light" : "dark";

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

      {/* Editorial Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerTitleCol}>
          <Text style={[styles.eyebrow, { color: palette.gold }]}>
            18 DISCOURSES · 700 VERSES
          </Text>
          <Text
            accessibilityRole="header"
            style={[styles.heading, { color: palette.ink }]}
            {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
          >
            Chapters
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              currentMode === "light" ? "Switch to dark theme" : "Switch to light theme"
            }
            onPress={() => {
              void updateSettings({
                themePreference: currentMode === "light" ? "dark" : "light",
              });
            }}
            style={styles.iconBtn}
          >
            <ThemeIcon
              color={palette.ink}
              size={20}
              isDark={currentMode === "dark"}
              cutoutColor={palette.bg}
            />
          </Pressable>
          <Link
            href="/search"
            accessibilityRole="link"
            accessibilityLabel="Search verses"
            style={styles.iconLink}
          >
            <View style={styles.iconBtn}>
              <SearchIcon color={palette.ink} size={21} />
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
                color={state.bookmarks.length > 0 ? palette.gold : palette.ink}
                size={21}
                filled={state.bookmarks.length > 0}
                cutoutColor={palette.bg}
              />
            </View>
          </Link>
        </View>
      </View>

      {/* Journey Sanctuary Card */}
      <View
        style={[
          styles.journeyCard,
          { backgroundColor: palette.featuredBg, borderColor: palette.rule },
        ]}
      >
        <SacredHalo size={156} style={styles.journeyHalo} />
        <View style={styles.journeyStatsRow}>
          <Text style={[styles.journeyStatMain, { color: palette.ink }]}>
            {`${totalRead} of 700 verses read`}
          </Text>
          <Text style={[styles.journeyStatMeta, { color: palette.muted }]}>
            {`${completedChapters}/18 chapters`}
          </Text>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: palette.pillBg }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${overallPct}%`,
                backgroundColor: completedChapters === 18 ? palette.gold : palette.accent,
              },
            ]}
          />
        </View>
        {lastReadParsed && state.lastReadVerseId ? (
          <Link
            href={`/verse/${state.lastReadVerseId}`}
            accessibilityRole="link"
            style={styles.resumeLink}
          >
            <Text style={[styles.resumeText, { color: palette.accent }]}>
              {`Continue reading · Chapter ${lastReadParsed.chapter}, Verse ${lastReadParsed.verse} →`}
            </Text>
          </Link>
        ) : (
          <Link href="/verse/1.1" accessibilityRole="link" style={styles.resumeLink}>
            <Text style={[styles.resumeText, { color: palette.accent }]}>
              Begin at Chapter 1, Verse 1 →
            </Text>
          </Link>
        )}
      </View>

      {/* Dismissible Reading Plan Promo Card */}
      {!state.dismissedHomeBanner ? (
        <View
          style={[
            styles.promoCard,
            { backgroundColor: palette.surface, borderColor: palette.rule },
          ]}
        >
          <Link href="/daily" accessibilityRole="link" style={styles.promoLink}>
            <View style={styles.promoInner}>
              <View style={[styles.promoIconWrap, { backgroundColor: palette.pillBg }]}>
                <SparkIcon color={palette.gold} size={16} />
              </View>
              <View style={styles.promoTextWrap}>
                <Text style={[styles.promoTitle, { color: palette.ink }]}>
                  New: The Gita in 21 days
                </Text>
                <Text style={[styles.promoSub, { color: palette.muted }]}>
                  3 verses a day · about 3 minutes
                </Text>
              </View>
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

      {/* 18 Rounded Chapter Cards */}
      <View style={styles.list}>
        {CHAPTERS.map((ch) => {
          const readCount = readByChapter.get(ch.chapter) ?? 0;
          const isCompleted = ch.verseCount > 0 && readCount >= ch.verseCount;
          const progress = ch.verseCount > 0 ? readCount / ch.verseCount : 0;
          const countLabel = readCount > 0 ? `${readCount}/${ch.verseCount}` : `${ch.verseCount}`;
          const subtitle = isCompleted
            ? `Completed · ${ch.verseCount} verses`
            : readCount > 0
              ? `${readCount} of ${ch.verseCount} verses read`
              : `${ch.verseCount} verses`;

          return (
            <Link
              key={ch.chapter}
              href={`/chapters/${ch.chapter}`}
              accessibilityRole="link"
              accessibilityLabel={
                isWeb ? undefined : `Chapter ${ch.chapter}: ${ch.titleEn}, ${countLabel} verses`
              }
              style={[
                styles.card,
                {
                  backgroundColor: palette.surface,
                  borderColor: isCompleted ? palette.gold : palette.rule,
                },
              ]}
            >
              <View style={styles.cardInner}>
                <ChapterRing
                  chapter={ch.chapter}
                  progress={progress}
                  size={46}
                  completed={isCompleted}
                />
                <View style={styles.cardText}>
                  <Text style={[styles.cardTitle, { color: palette.ink }]}>{ch.titleEn}</Text>
                  <Text style={[styles.cardSubtitle, { color: palette.muted }]}>{subtitle}</Text>
                </View>
                <Text
                  style={[
                    styles.cardCount,
                    { color: isCompleted ? palette.gold : palette.muted },
                  ]}
                >
                  {countLabel}
                </Text>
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
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingTop: 6,
    paddingBottom: 16,
    gap: 8,
  },
  headerTitleCol: {
    gap: 4,
    flex: 1,
  },
  eyebrow: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 0.9,
  },
  heading: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.4,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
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
  journeyCard: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 10,
    marginBottom: 12,
    overflow: "hidden",
    position: "relative",
    gap: 10,
  },
  journeyHalo: {
    position: "absolute",
    right: -38,
    top: -42,
  },
  journeyStatsRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 8,
  },
  journeyStatMain: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    fontWeight: "600",
  },
  journeyStatMeta: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  progressTrack: {
    height: 5,
    borderRadius: 999,
    overflow: "hidden",
    width: "100%",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  resumeLink: {
    minHeight: 44,
    paddingVertical: 10,
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  resumeText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 14,
    fontWeight: "600",
  },
  promoCard: {
    borderWidth: 1,
    borderRadius: 16,
    paddingLeft: 14,
    paddingRight: 4,
    paddingVertical: 10,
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
  promoInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  promoIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  promoTextWrap: {
    flex: 1,
    gap: 2,
  },
  promoTitle: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 15,
    fontWeight: "600",
  },
  promoSub: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
  },
  list: {
    gap: 10,
  },
  card: {
    borderWidth: 1,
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
    fontSize: 16,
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
