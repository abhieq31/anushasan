import { Link } from "expo-router";
import { useState, useSyncExternalStore } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { PageShell } from "../components/PageShell";
import { VerseDisplay } from "../components/VerseDisplay";
import copy from "../data/copy.json";
import { getDailyAssignmentForDateKey, getLocalDateParts } from "../lib/daily";
import { getServerExportDateKey } from "../lib/ssr-date";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import { ATTRIBUTES, TODAY_POOL_BY_ID } from "../lib/today-catalog";

const QUICK_JUMP_PLANNED: readonly { label: string; milestone: string }[] = [
  { label: copy.headings.attributes, milestone: "M4" },
  { label: copy.headings.saved, milestone: "M4" },
  { label: copy.headings.search, milestone: "M4" },
  { label: copy.headings.record, milestone: "M3" },
];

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

export default function HomeScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const dateKey = useDailyDateKey();
  const [carriedOut, setCarriedOut] = useState(false);

  const assignment = getDailyAssignmentForDateKey(dateKey, ATTRIBUTES, TODAY_POOL_BY_ID);
  const attrNumber = String(assignment.attributeIndex + 1).padStart(2, "0");

  return (
    <PageShell>
      {/* Top Header Band */}
      <View style={[styles.topBand, { borderBottomColor: palette.rule }]}>
        <Text style={[styles.eyebrow, { color: palette.accent }]}>
          {`${copy.headings.orderOfTheDay.toUpperCase()} · 0630 HRS`}
        </Text>
        <Text style={[styles.dateText, { color: palette.muted }]}>{assignment.dateKey}</Text>
      </View>

      {/* Attribute Title & Daily Verse (Zero-Fetch from inline today-pool.json) */}
      <View style={styles.section}>
        <Text
          accessibilityRole="header"
          style={[styles.attributeHeading, { color: palette.ink }]}
          {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
        >
          {`${attrNumber} · ${assignment.attribute.title}`}
        </Text>

        {assignment.attribute.one_line ? (
          <Text style={[styles.oneLine, { color: palette.muted }]}>
            {assignment.attribute.one_line}
          </Text>
        ) : null}

        <View style={styles.verseWrap}>
          <VerseDisplay verse={assignment.verse} />
        </View>

        <View style={[styles.refRow, { borderTopColor: palette.rule }]}>
          <Text style={[styles.refText, { color: palette.muted }]}>
            {`BG ${assignment.verse.id}`}
          </Text>
          <Link
            href={`/verse/${assignment.verse.id}`}
            style={[styles.textLink, { color: palette.accent }]}
            accessibilityRole="link"
            accessibilityLabel={`Read in chapter (Bhagavad Gita ${assignment.verse.id})`}
          >
            Read in chapter →
          </Link>
        </View>
      </View>

      {/* Order of the Day Action */}
      <View style={[styles.orderSection, { borderTopColor: palette.rule }]}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionLabel, { color: palette.muted }]}
          {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
        >
          {copy.headings.orderOfTheDay.toUpperCase()}
        </Text>

        <Text style={[styles.orderText, { color: palette.ink }]}>
          {assignment.order ?? copy.emptyStates.ordersTodo}
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityState={isWeb ? undefined : { checked: carriedOut }}
          accessibilityLabel={
            carriedOut ? "Order carried out" : `Mark ${copy.headings.carriedOut}`
          }
          {...(isWeb ? ({ "aria-pressed": carriedOut } as Record<string, boolean>) : {})}
          onPress={() => setCarriedOut((prev) => !prev)}
          style={[
            styles.orderButton,
            {
              borderColor: palette.accent,
              backgroundColor: carriedOut ? palette.accent : "transparent",
            },
          ]}
        >
          <Text
            style={[
              styles.orderButtonText,
              { color: carriedOut ? palette.onAccent : palette.accent },
            ]}
          >
            {carriedOut ? `${copy.headings.carriedOut} — Yes` : copy.headings.carriedOut}
          </Text>
        </Pressable>
      </View>

      {/* Quick-Jump Navigation */}
      <View
        style={[styles.navSection, { borderTopColor: palette.rule }]}
        accessibilityRole={isWeb ? undefined : "menu"}
        accessibilityLabel={isWeb ? undefined : "Quick jump"}
        {...(isWeb
          ? ({ role: "navigation", "aria-label": "Quick jump" } as Record<string, string>)
          : {})}
      >
        <Text style={[styles.sectionLabel, { color: palette.muted }]}>INDEX</Text>

        <View style={styles.navGrid}>
          <Link
            href="/chapters"
            style={[styles.navLinkLive, { borderColor: palette.accent, color: palette.accent }]}
            accessibilityRole="link"
            accessibilityLabel={copy.headings.chapters}
          >
            {copy.headings.chapters}
          </Link>

          {QUICK_JUMP_PLANNED.map((item) => (
            <View key={item.label} style={[styles.navItemMuted, { borderColor: palette.rule }]}>
              <Text style={[styles.navItemMutedText, { color: palette.muted }]}>
                {`${item.label} · ${item.milestone}`}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  topBand: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  eyebrow: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    letterSpacing: 1.1,
  },
  dateText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  section: {
    paddingTop: 28,
    paddingBottom: 24,
  },
  attributeHeading: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 28,
    lineHeight: 36,
    marginBottom: 8,
  },
  oneLine: {
    fontFamily: FONT_FAMILIES.serifItalic,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 12,
  },
  verseWrap: {
    marginTop: 18,
    marginBottom: 24,
  },
  refRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    paddingTop: 8,
    minHeight: 44,
  },
  refText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    letterSpacing: 0.6,
  },
  textLink: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    minHeight: 44,
    paddingVertical: 12,
    paddingLeft: 12,
  },
  orderSection: {
    borderTopWidth: 1,
    paddingVertical: 24,
    gap: 14,
  },
  sectionLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 1.2,
  },
  orderText: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 18,
    lineHeight: 28,
  },
  orderButton: {
    alignSelf: "flex-start",
    borderWidth: 1,
    paddingHorizontal: 22,
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
  },
  orderButtonText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    letterSpacing: 0.5,
  },
  navSection: {
    borderTopWidth: 1,
    paddingTop: 24,
    gap: 14,
  },
  navGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  navLinkLive: {
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 44,
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
  },
  navItemMuted: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: "center",
  },
  navItemMutedText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
});
