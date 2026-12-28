import { Link } from "expo-router";
import { Platform, StyleSheet, Text, View } from "react-native";
import { PageShell } from "../components/PageShell";
import copy from "../data/copy.json";
import { getDailyAssignmentForDateKey, getLocalDateParts } from "../lib/daily";
import { useAppState } from "../lib/state";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import { ATTRIBUTES, TODAY_POOL_BY_ID } from "../lib/today-catalog";

function getLastSevenDateKeys(todayKey: string): string[] {
  const parts = todayKey.split("-").map((p) => Number.parseInt(p, 10));
  const y = parts[0] ?? 2026;
  const m = (parts[1] ?? 1) - 1;
  const d = parts[2] ?? 1;
  const out: string[] = [];
  for (let i = 0; i < 7; i++) {
    const dt = new Date(Date.UTC(y, m, d - i));
    const yy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(dt.getUTCDate()).padStart(2, "0");
    out.push(`${yy}-${mm}-${dd}`);
  }
  return out;
}

export default function FairReviewScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const { state } = useAppState();

  const todayKey = getLocalDateParts(new Date()).dateKey;
  const weekKeys = getLastSevenDateKeys(todayKey);
  const weekKeySet = new Set(weekKeys);

  let reportedCount = 0;
  let ordersYes = 0;
  let ordersNo = 0;
  for (const key of weekKeys) {
    const entry = state.daily[key];
    if (entry?.reportSubmittedAt) reportedCount += 1;
    if (entry?.orderCarriedOut === true) ordersYes += 1;
    if (entry?.orderCarriedOut === false) ordersNo += 1;
  }

  const weekDecisions = state.decisionsLog.filter((dec) => weekKeySet.has(dec.decidedDateKey));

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
          href="/record"
          style={[styles.navLink, { color: palette.accent }]}
          accessibilityRole="link"
        >
          {copy.headings.record}
        </Link>
      </View>

      <Text style={[styles.eyebrow, { color: palette.accent }]}>
        {`SUNDAY STANDARD · ${weekKeys[6]} TO ${weekKeys[0]}`}
      </Text>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: palette.ink }]}
        {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
      >
        {copy.headings.fairReview}
      </Text>
      <Text style={[styles.subtitle, { color: palette.muted }]}>
        Same standard every week: what was due versus what was actually done.
      </Text>

      <View style={[styles.countsRow, { borderColor: palette.rule }]}>
        <View style={[styles.countCell, { borderRightColor: palette.rule }]}>
          <Text style={[styles.countNum, { color: palette.ink }]}>{`${reportedCount}/7`}</Text>
          <Text style={[styles.countLabel, { color: palette.muted }]}>REPORTS FILED</Text>
        </View>
        <View style={[styles.countCell, { borderRightColor: palette.rule }]}>
          <Text style={[styles.countNum, { color: palette.ink }]}>{`${ordersYes}/${ordersYes + ordersNo}`}</Text>
          <Text style={[styles.countLabel, { color: palette.muted }]}>ORDERS YES</Text>
        </View>
        <View style={styles.countCellLast}>
          <Text style={[styles.countNum, { color: palette.ink }]}>{weekDecisions.length}</Text>
          <Text style={[styles.countLabel, { color: palette.muted }]}>DECISIONS</Text>
        </View>
      </View>

      <View style={[styles.section, { borderTopColor: palette.rule }]}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionLabel, { color: palette.muted }]}
          {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
        >
          7-DAY LEDGER
        </Text>
        {weekKeys.map((dateKey) => {
          const entry = state.daily[dateKey];
          const assignment = getDailyAssignmentForDateKey(dateKey, ATTRIBUTES, TODAY_POOL_BY_ID);
          const status =
            entry?.orderCarriedOut === true
              ? "Yes"
              : entry?.orderCarriedOut === false
                ? "No"
                : "Not reported";
          return (
            <View key={dateKey} style={[styles.dayRow, { borderBottomColor: palette.rule }]}>
              <View style={styles.dayTop}>
                <Text style={[styles.metaMono, { color: palette.accent }]}>{dateKey}</Text>
                <Text style={[styles.metaMono, { color: palette.ink }]}>{status}</Text>
              </View>
              <Text style={[styles.dayAttr, { color: palette.ink }]}>
                {`${assignment.attribute.title} · BG ${assignment.verse.id}`}
              </Text>
              <Text style={[styles.dayDetail, { color: palette.muted }]}>
                {`Studied: ${entry?.studiedToday ? entry.studiedToday : "—"}`}
              </Text>
              <Text style={[styles.dayDetail, { color: palette.muted }]}>
                {`Self-Confession: ${entry?.wrongToday ? entry.wrongToday : "—"}`}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={[styles.section, { borderTopColor: palette.rule }]}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionLabel, { color: palette.muted }]}
          {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
        >
          WEEKLY REVIEW QUESTIONS
        </Text>
        {copy.reviewQuestions.length === 0 ? (
          <Text style={[styles.dayDetail, { color: palette.muted }]}>
            No custom review questions configured in data/copy.json yet.
          </Text>
        ) : (
          copy.reviewQuestions.map((q) => (
            <Text key={q} style={[styles.dayAttr, { color: palette.ink }]}>
              {q}
            </Text>
          ))
        )}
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
  navLink: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    minHeight: 44,
    paddingVertical: 12,
  },
  eyebrow: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 1.1,
    marginTop: 22,
    marginBottom: 6,
  },
  title: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 30,
    lineHeight: 38,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  countsRow: {
    flexDirection: "row",
    borderWidth: 1,
    marginBottom: 24,
  },
  countCell: {
    flex: 1,
    borderRightWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 4,
  },
  countCellLast: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 4,
  },
  countNum: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 22,
  },
  countLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 10,
    letterSpacing: 0.6,
    textAlign: "center",
  },
  section: {
    borderTopWidth: 1,
    paddingTop: 18,
    paddingBottom: 16,
    gap: 12,
  },
  sectionLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 1.1,
  },
  dayRow: {
    borderBottomWidth: 1,
    paddingVertical: 12,
    gap: 4,
  },
  dayTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metaMono: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  dayAttr: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 17,
    lineHeight: 24,
  },
  dayDetail: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 15,
    lineHeight: 22,
  },
});
