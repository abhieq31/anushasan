import { Link, useRouter } from "expo-router";
import { useMemo, useSyncExternalStore } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { PageShell } from "../components/PageShell";
import { getDailyAssignmentForDateKey, getLocalDateParts } from "../lib/daily";
import { getPlanProgress, READING_PLANS } from "../lib/reading-plans";
import { getServerExportDateKey } from "../lib/ssr-date";
import { useAppState } from "../lib/state";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import { ATTRIBUTES, TODAY_POOL_BY_ID } from "../lib/today-catalog";

const emptySubscribe = (): (() => void) => () => {};
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

function getClientDateKey(): string {
  return getLocalDateParts(new Date()).dateKey;
}

function getHydrationDateKey(): string {
  if (typeof document !== "undefined") {
    const content = document
      .querySelector('meta[name="anushasan-ssr-date"]')
      ?.getAttribute("content");
    if (content && DATE_KEY_RE.test(content)) {
      return content;
    }
  }
  return getServerExportDateKey();
}

function useDailyDateKey(): string {
  return useSyncExternalStore(emptySubscribe, getClientDateKey, getHydrationDateKey);
}

export default function DailyScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const router = useRouter();
  const dateKey = useDailyDateKey();
  const { state, startPlan } = useAppState();

  const assignment = getDailyAssignmentForDateKey(dateKey, ATTRIBUTES, TODAY_POOL_BY_ID);
  const readSet = useMemo(() => new Set<string>(state.readVerses), [state.readVerses]);

  return (
    <PageShell activeTab="daily">
      <View style={styles.headerRow}>
        <Text
          accessibilityRole="header"
          style={[styles.heading, { color: palette.ink }]}
          {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
        >
          Daily
        </Text>
      </View>

      {/* Featured Verse of the Day Card (Zero-fetch from inline today-pool.json) */}
      <View style={[styles.featuredCard, { backgroundColor: palette.featuredBg }]}>
        <Text style={[styles.eyebrow, { color: palette.accent }]}>
          {`Verse of the Day · ${assignment.verse.id}`}
        </Text>

        <Text selectable style={[styles.verseText, { color: palette.ink }]}>
          {assignment.verse.translation_en}
        </Text>

        <Text style={[styles.speakerMeta, { color: palette.muted }]}>
          {`${assignment.verse.speaker} said · Chapter ${assignment.verse.chapter}, Verse ${assignment.verse.verse}`}
        </Text>

        <Link
          href={`/verse/${assignment.verse.id}`}
          accessibilityRole="link"
          accessibilityLabel={
            isWeb ? undefined : `Read the meaning of Bhagavad Gita ${assignment.verse.id}`
          }
          style={[styles.ctaButton, { backgroundColor: palette.accent }]}
        >
          <Text style={[styles.ctaText, { color: palette.onAccent }]}>Read the meaning</Text>
        </Link>
      </View>

      {/* Reading Plans Section */}
      <Text
        accessibilityRole="header"
        style={[styles.sectionTitle, { color: palette.accent }]}
        {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
      >
        Read a little every day
      </Text>

      <View style={styles.plansList}>
        {READING_PLANS.map((plan) => {
          const isActive = state.activePlanIds.includes(plan.id);
          const progress = getPlanProgress(plan, readSet);

          return (
            <View
              key={plan.id}
              style={[styles.planCard, { backgroundColor: palette.surface }]}
            >
              <View style={styles.planTopRow}>
                <View style={styles.planTextCol}>
                  <Text style={[styles.planTitle, { color: palette.ink }]}>{plan.title}</Text>
                  <Text style={[styles.planSub, { color: palette.muted }]}>
                    {isActive
                      ? `Day ${progress.currentDay} of ${progress.totalDays} · ${progress.completedCount}/${progress.totalCount} read`
                      : plan.subtitle}
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    isWeb ? undefined : `${isActive ? "Continue" : "Start"} ${plan.title}`
                  }
                  onPress={() => {
                    startPlan(plan.id);
                    router.push(`/verse/${progress.nextUnreadVerseId}`);
                  }}
                  style={[styles.planPill, { backgroundColor: palette.pillBg }]}
                >
                  <Text style={[styles.planPillText, { color: palette.accent }]}>
                    {isActive ? "Continue" : "Start"}
                  </Text>
                </Pressable>
              </View>

              {isActive ? (
                <View style={styles.todayRow}>
                  {progress.todayVerseIds.map((vid) => {
                    const done = readSet.has(vid);
                    return (
                      <Link
                        key={vid}
                        href={`/verse/${vid}`}
                        accessibilityRole="link"
                        accessibilityLabel={isWeb ? undefined : `Verse ${vid}${done ? ", read" : ""}`}
                        style={[
                          styles.verseChip,
                          {
                            backgroundColor: done ? palette.pillBg : palette.surfaceElevated,
                            borderColor: done ? palette.accent : palette.rule,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.verseChipText,
                            { color: done ? palette.accent : palette.ink },
                          ]}
                        >
                          {done ? `✓ ${vid}` : vid}
                        </Text>
                      </Link>
                    );
                  })}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    paddingTop: 4,
    paddingBottom: 14,
  },
  heading: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 30,
    fontWeight: "600",
    letterSpacing: -0.4,
  },
  featuredCard: {
    borderRadius: 20,
    padding: 20,
    gap: 14,
    marginBottom: 24,
  },
  eyebrow: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 15,
    fontWeight: "600",
  },
  verseText: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 22,
    lineHeight: 32,
  },
  speakerMeta: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  ctaButton: {
    marginTop: 6,
    borderRadius: 999,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    textAlign: "center",
  },
  ctaText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 16,
    fontWeight: "600",
  },
  sectionTitle: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  plansList: {
    gap: 12,
  },
  planCard: {
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  planTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  planTextCol: {
    flex: 1,
    gap: 4,
  },
  planTitle: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: "600",
  },
  planSub: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    lineHeight: 19,
  },
  planPill: {
    borderRadius: 999,
    minHeight: 44,
    minWidth: 88,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  planPillText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 15,
    fontWeight: "600",
  },
  todayRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  verseChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  verseChipText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
  },
});
