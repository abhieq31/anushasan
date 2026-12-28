import { Link, useLocalSearchParams } from "expo-router";
import { Platform, StyleSheet, Text, View } from "react-native";
import { PageShell } from "../../components/PageShell";
import { VerseDisplay } from "../../components/VerseDisplay";
import copy from "../../data/copy.json";
import { useAppState } from "../../lib/state";
import { FONT_FAMILIES, useTheme } from "../../lib/theme";
import { ATTRIBUTES, TODAY_POOL_BY_ID } from "../../lib/today-catalog";

export default function AttributeDetailScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const params = useLocalSearchParams<{ key?: string }>();
  const key = typeof params.key === "string" ? params.key : "";
  const { state } = useAppState();

  const index = ATTRIBUTES.findIndex((a) => a.key === key);
  const attr = index >= 0 ? ATTRIBUTES[index] : undefined;

  if (!attr) {
    return (
      <PageShell>
        <View style={[styles.topBand, { borderBottomColor: palette.rule }]}>
          <Link href="/attributes" style={[styles.navLink, { color: palette.accent }]}>
            {`← ${copy.headings.attributes}`}
          </Link>
        </View>
        <Text accessibilityRole="header" style={[styles.title, { color: palette.ink }]}>
          Attribute not found
        </Text>
      </PageShell>
    );
  }

  const num = String(index + 1).padStart(2, "0");
  const pastLogs = Object.values(state.daily)
    .filter((d) => d.attributeKey === attr.key)
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey));

  return (
    <PageShell>
      <View
        style={[styles.topBand, { borderBottomColor: palette.rule }]}
        {...(isWeb ? ({ role: "navigation", "aria-label": "Breadcrumb" } as Record<string, string>) : {})}
      >
        <Link
          href="/attributes"
          style={[styles.navLink, { color: palette.accent }]}
          accessibilityRole="link"
        >
          {`← ${copy.headings.attributes}`}
        </Link>
        <Text style={[styles.metaMono, { color: palette.muted }]}>{`${attr.verses.length} verses`}</Text>
      </View>

      <Text style={[styles.eyebrow, { color: palette.accent }]}>{`ATTRIBUTE ${num} OF 10`}</Text>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: palette.ink }]}
        {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
      >
        {attr.title}
      </Text>
      <Text style={[styles.oneLine, { color: palette.muted }]}>
        {attr.one_line ? attr.one_line : copy.emptyStates.oneLineTodo}
      </Text>

      <View style={[styles.section, { borderTopColor: palette.rule }]}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionLabel, { color: palette.muted }]}
          {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
        >
          CURATED VERSES
        </Text>
        <View style={styles.versesList}>
          {attr.verses.map((id) => {
            const verse = TODAY_POOL_BY_ID.get(id);
            if (!verse) return null;
            return (
              <View key={id} style={[styles.verseCard, { borderBottomColor: palette.rule }]}>
                <View style={styles.verseHeader}>
                  <Text style={[styles.metaMono, { color: palette.accent }]}>{`BG ${id}`}</Text>
                  <Link
                    href={`/verse/${id}`}
                    accessibilityRole="link"
                    style={[styles.readLink, { color: palette.accent }]}
                  >
                    Read →
                  </Link>
                </View>
                <VerseDisplay
                  verse={verse}
                  showSpeaker
                  showSanskrit={state.settings.showSanskrit}
                  showTransliteration={state.settings.showTransliteration}
                  fontScale={state.settings.fontScale}
                />
              </View>
            );
          })}
        </View>
      </View>

      <View style={[styles.section, { borderTopColor: palette.rule }]}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionLabel, { color: palette.muted }]}
          {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
        >
          PAST ORDERS & LOGS
        </Text>
        {pastLogs.length === 0 ? (
          <Text style={[styles.body, { color: palette.muted }]}>
            {attr.orders.length === 0
              ? `${copy.emptyStates.ordersTodo} — No entries recorded for this attribute yet.`
              : "No entries recorded for this attribute yet."}
          </Text>
        ) : (
          pastLogs.map((log) => (
            <View key={log.dateKey} style={[styles.logRow, { borderBottomColor: palette.rule }]}>
              <Text style={[styles.metaMono, { color: palette.accent }]}>{log.dateKey}</Text>
              <Text style={[styles.body, { color: palette.ink }]}>
                {`Order: ${
                  log.orderCarriedOut === true
                    ? "Yes"
                    : log.orderCarriedOut === false
                      ? "No"
                      : "Not reported"
                } · BG ${log.verseId}`}
              </Text>
              {log.studiedToday ? (
                <Text style={[styles.bodyMuted, { color: palette.muted }]}>
                  {`Studied: ${log.studiedToday}`}
                </Text>
              ) : null}
            </View>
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
    marginBottom: 8,
  },
  oneLine: {
    fontFamily: FONT_FAMILIES.serifItalic,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 22,
  },
  section: {
    borderTopWidth: 1,
    paddingTop: 20,
    paddingBottom: 16,
    gap: 14,
  },
  sectionLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 1.1,
  },
  versesList: {
    gap: 18,
  },
  verseCard: {
    borderBottomWidth: 1,
    paddingBottom: 20,
    gap: 12,
  },
  verseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  readLink: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    minHeight: 44,
    paddingVertical: 12,
    paddingLeft: 12,
  },
  logRow: {
    borderBottomWidth: 1,
    paddingVertical: 12,
    gap: 4,
  },
  metaMono: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  body: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 24,
  },
  bodyMuted: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 15,
    lineHeight: 22,
  },
});
