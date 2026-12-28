import { StyleSheet, Text, View } from "react-native";
import { FONT_FAMILIES, FONT_SCALE_MULTIPLIER, useTheme } from "../lib/theme";
import type { FontScale, GitaVerse } from "../lib/types";

interface VerseDisplayProps {
  verse: GitaVerse;
  showSpeaker?: boolean;
  showSource?: boolean;
  showSanskrit?: boolean;
  showTransliteration?: boolean;
  fontScale?: FontScale;
}

export function VerseDisplay({
  verse,
  showSpeaker = true,
  showSource = false,
  fontScale = "md",
}: VerseDisplayProps) {
  const palette = useTheme();
  const scale = FONT_SCALE_MULTIPLIER[fontScale];

  return (
    <View style={styles.block}>
      {showSpeaker ? (
        <Text style={[styles.speaker, { color: palette.accent }]}>
          {`${verse.speaker} said · Chapter ${verse.chapter}, Verse ${verse.verse}`}
        </Text>
      ) : null}

      <Text
        selectable
        style={[
          styles.english,
          { color: palette.ink, fontSize: Math.round(19 * scale), lineHeight: Math.round(30 * scale) },
        ]}
      >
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
    gap: 12,
  },
  speaker: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    fontWeight: "600",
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
