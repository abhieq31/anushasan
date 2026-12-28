import { Platform, StyleSheet, Text, View } from "react-native";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import type { GitaVerse } from "../lib/types";

interface VerseDisplayProps {
  verse: GitaVerse;
  showSource?: boolean;
}

export function VerseDisplay({ verse, showSource = false }: VerseDisplayProps) {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";

  return (
    <View style={styles.block}>
      <Text
        selectable
        style={[styles.sanskrit, { color: palette.ink }]}
        {...(isWeb ? ({ lang: "sa" } as Record<string, string>) : {})}
      >
        {verse.sanskrit}
      </Text>

      <Text
        selectable
        style={[styles.transliteration, { color: palette.muted }]}
        {...(isWeb ? ({ lang: "sa-Latn" } as Record<string, string>) : {})}
      >
        {verse.transliteration_iast}
      </Text>

      <Text selectable style={[styles.english, { color: palette.ink }]}>
        {verse.translation_en}
      </Text>

      {showSource ? (
        <Text style={[styles.source, { color: palette.muted }]}>{verse.source}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: 18,
  },
  sanskrit: {
    fontFamily: FONT_FAMILIES.sanskrit,
    fontSize: 21,
    lineHeight: 36,
  },
  transliteration: {
    fontFamily: FONT_FAMILIES.serifItalic,
    fontSize: 16,
    lineHeight: 26,
  },
  english: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 19,
    lineHeight: 30,
  },
  source: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 4,
  },
});
