import { Link } from "expo-router";
import { Platform, StyleSheet, Text, View } from "react-native";
import { PageShell } from "../../components/PageShell";
import copy from "../../data/copy.json";
import { FONT_FAMILIES, useTheme } from "../../lib/theme";
import { ATTRIBUTES } from "../../lib/today-catalog";

export default function AttributesIndexScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";

  return (
    <PageShell>
      <View
        style={[styles.topBand, { borderBottomColor: palette.rule }]}
        {...(isWeb ? ({ role: "navigation", "aria-label": "Breadcrumb" } as Record<string, string>) : {})}
      >
        <Link href="/" style={[styles.navLink, { color: palette.accent }]} accessibilityRole="link">
          {`← ${copy.headings.orderOfTheDay}`}
        </Link>
        <Text style={[styles.countText, { color: palette.muted }]}>10 attributes</Text>
      </View>

      <Text
        accessibilityRole="header"
        style={[styles.title, { color: palette.ink }]}
        {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
      >
        {copy.headings.attributes}
      </Text>

      <View style={[styles.list, { borderTopColor: palette.rule }]}>
        {ATTRIBUTES.map((attr, idx) => {
          const num = String(idx + 1).padStart(2, "0");
          return (
            <Link
              key={attr.key}
              href={`/attributes/${attr.key}`}
              accessibilityRole="link"
              style={[styles.row, { borderBottomColor: palette.rule }]}
            >
              <View style={styles.rowInner}>
                <Text style={[styles.numText, { color: palette.accent }]}>{num}</Text>
                <View style={styles.rowText}>
                  <Text style={[styles.attrTitle, { color: palette.ink }]}>{attr.title}</Text>
                  <Text style={[styles.oneLine, { color: palette.muted }]}>
                    {attr.one_line ? attr.one_line : copy.emptyStates.oneLineTodo}
                  </Text>
                </View>
                <Text style={[styles.verseCount, { color: palette.muted }]}>
                  {`${attr.verses.length}`}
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
  countText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  title: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 30,
    lineHeight: 38,
    marginTop: 24,
    marginBottom: 20,
  },
  list: {
    borderTopWidth: 1,
  },
  row: {
    borderBottomWidth: 1,
    paddingVertical: 14,
    minHeight: 64,
    justifyContent: "center",
  },
  rowInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    width: "100%",
  },
  numText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 14,
    width: 28,
  },
  rowText: {
    flex: 1,
    gap: 3,
  },
  attrTitle: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 19,
    lineHeight: 26,
  },
  oneLine: {
    fontFamily: FONT_FAMILIES.serifItalic,
    fontSize: 14,
    lineHeight: 20,
  },
  verseCount: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    minWidth: 24,
    textAlign: "right",
  },
});
