import { Link } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { PageShell } from "../components/PageShell";
import copy from "../data/copy.json";
import { getDailyAssignmentForDateKey, getLocalDateParts } from "../lib/daily";
import { downloadJsonFile } from "../lib/export-file";
import { useAppState } from "../lib/state";
import { computeRecordCounts, exportAppStateJson } from "../lib/storage";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import { ATTRIBUTES, TODAY_POOL_BY_ID } from "../lib/today-catalog";
import type { CompletedDecision } from "../lib/types";

const ATTRIBUTE_TITLES = new Map<string, string>(ATTRIBUTES.map((a) => [a.key, a.title]));

export default function RecordScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const { state } = useAppState();
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const counts = computeRecordCounts(state);
  const decisionsByDate = new Map<string, CompletedDecision[]>();
  for (const dec of state.decisionsLog) {
    const existing = decisionsByDate.get(dec.decidedDateKey);
    if (existing) {
      existing.push(dec);
    } else {
      decisionsByDate.set(dec.decidedDateKey, [dec]);
    }
  }

  const allDates = [
    ...new Set<string>([...Object.keys(state.daily), ...decisionsByDate.keys()]),
  ].sort((a, b) => b.localeCompare(a));

  const handleExport = (): void => {
    const todayKey = getLocalDateParts(new Date()).dateKey;
    const payload = exportAppStateJson(state);
    void downloadJsonFile(`anushasan-record-${todayKey}.json`, payload)
      .then(() => {
        setExportStatus(`Exported anushasan-record-${todayKey}.json`);
      })
      .catch((err: unknown) => {
        setExportStatus(err instanceof Error ? err.message : "Export failed.");
      });
  };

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
          href="/settings"
          style={[styles.navLink, { color: palette.accent }]}
          accessibilityRole="link"
        >
          {copy.headings.settings}
        </Link>
      </View>

      <Text
        accessibilityRole="header"
        style={[styles.title, { color: palette.ink }]}
        {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
      >
        {copy.headings.record}
      </Text>

      {/* Plain counts only: no streaks, badges, flames, or leaderboards */}
      <View style={[styles.countsRow, { borderColor: palette.rule }]}>
        <View style={[styles.countCell, { borderRightColor: palette.rule }]}>
          <Text style={[styles.countNumber, { color: palette.ink }]}>{counts.daysReported}</Text>
          <Text style={[styles.countLabel, { color: palette.muted }]}>DAYS REPORTED</Text>
        </View>
        <View style={[styles.countCell, { borderRightColor: palette.rule }]}>
          <Text style={[styles.countNumber, { color: palette.ink }]}>
            {counts.ordersCarriedOut}
          </Text>
          <Text style={[styles.countLabel, { color: palette.muted }]}>ORDERS CARRIED OUT</Text>
        </View>
        <View style={styles.countCellLast}>
          <Text style={[styles.countNumber, { color: palette.ink }]}>{counts.decisionsMade}</Text>
          <Text style={[styles.countLabel, { color: palette.muted }]}>DECISIONS MADE</Text>
        </View>
      </View>

      <View style={[styles.logSection, { borderTopColor: palette.rule }]}>
        {allDates.length === 0 ? (
          <Text style={[styles.emptyText, { color: palette.muted }]}>
            No entries recorded yet.
          </Text>
        ) : (
          allDates.map((dateKey) => {
            const entry = state.daily[dateKey];
            const dayDecisions = decisionsByDate.get(dateKey) ?? [];
            const attrTitle =
              (entry?.attributeKey ? ATTRIBUTE_TITLES.get(entry.attributeKey) : undefined) ??
              getDailyAssignmentForDateKey(dateKey, ATTRIBUTES, TODAY_POOL_BY_ID).attribute.title;
            const orderText =
              entry?.orderCarriedOut === true
                ? "Yes"
                : entry?.orderCarriedOut === false
                  ? "No"
                  : "Not reported";

            return (
              <View key={dateKey} style={[styles.dayCard, { borderBottomColor: palette.rule }]}>
                <View style={styles.dayHeader}>
                  <Text style={[styles.dateText, { color: palette.accent }]}>{dateKey}</Text>
                  <Text style={[styles.attrText, { color: palette.ink }]}>{attrTitle}</Text>
                </View>

                <Text style={[styles.entryLine, { color: palette.ink }]}>
                  <Text style={[styles.entryKey, { color: palette.muted }]}>{"Order: "}</Text>
                  {orderText}
                </Text>

                <Text style={[styles.entryLine, { color: palette.ink }]}>
                  <Text style={[styles.entryKey, { color: palette.muted }]}>{"Studied: "}</Text>
                  {entry?.studiedToday ? entry.studiedToday : "—"}
                </Text>

                <Text style={[styles.entryLine, { color: palette.ink }]}>
                  <Text style={[styles.entryKey, { color: palette.muted }]}>
                    {"Self-Confession: "}
                  </Text>
                  {entry?.wrongToday ? entry.wrongToday : "—"}
                </Text>

                {dayDecisions.map((dec) => (
                  <Text key={dec.id} style={[styles.entryLine, { color: palette.ink }]}>
                    <Text style={[styles.entryKey, { color: palette.muted }]}>{"Decided: "}</Text>
                    {`${dec.text} (${dec.pendingDays}d pending)`}
                  </Text>
                ))}
              </View>
            );
          })
        )}
      </View>

      <View style={styles.exportWrap}>
        <Pressable
          accessibilityRole="button"
          onPress={handleExport}
          style={[styles.exportButton, { borderColor: palette.accent }]}
        >
          <Text style={[styles.exportButtonText, { color: palette.accent }]}>Export JSON</Text>
        </Pressable>
        {exportStatus ? (
          <Text style={[styles.statusText, { color: palette.muted }]}>{exportStatus}</Text>
        ) : null}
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
  title: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 30,
    lineHeight: 38,
    marginTop: 24,
    marginBottom: 20,
  },
  countsRow: {
    flexDirection: "row",
    borderWidth: 1,
    marginBottom: 28,
  },
  countCell: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderRightWidth: 1,
    alignItems: "center",
    gap: 4,
  },
  countCellLast: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: "center",
    gap: 4,
  },
  countNumber: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 24,
    lineHeight: 30,
  },
  countLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 10,
    letterSpacing: 0.6,
    textAlign: "center",
  },
  logSection: {
    borderTopWidth: 1,
  },
  emptyText: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    paddingVertical: 24,
  },
  dayCard: {
    borderBottomWidth: 1,
    paddingVertical: 18,
    gap: 6,
  },
  dayHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    gap: 12,
    marginBottom: 4,
  },
  dateText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
  },
  attrText: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 18,
  },
  entryLine: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 24,
  },
  entryKey: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  exportWrap: {
    paddingTop: 24,
    gap: 10,
  },
  exportButton: {
    alignSelf: "flex-start",
    borderWidth: 1,
    paddingHorizontal: 20,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  exportButtonText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
  },
  statusText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
});
