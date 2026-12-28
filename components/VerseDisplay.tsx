import { Platform, StyleSheet, Text, View } from "react-native";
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
  showSanskrit = true,
  showTransliteration = true,
  fontScale = "md",
}: VerseDisplayProps) {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const scale = FONT_SCALE_MULTIPLIER[fontScale];

  return (
    <View style={styles.block}>
      {showSpeaker ? (
        <Text style={[styles.speaker, { color: palette.accent }]}>
          {`${verse.speaker.toUpperCase()} SPEAKS`}
        </Text>
      ) : null}

      {showSanskrit ? (
        <Text
          selectable
          style={[
            styles.sanskrit,
            { color: palette.ink, fontSize: Math.round(21 * scale), lineHeight: Math.round(36 * scale) },
          ]}
          {...(isWeb ? ({ lang: "sa" } as Record<string, string>) : {})}
        >
          {verse.sanskrit}
        </Text>
      ) : null}

      {showTransliteration ? (
        <Text
          selectable
          style={[
            styles.transliteration,
            { color: palette.muted, fontSize: Math.round(16 * scale), lineHeight: Math.round(26 * scale) },
          ]}
          {...(isWeb ? ({ lang: "sa-Latn" } as Record<string, string>) : {})}
        >
          {verse.transliteration_iast}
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
    gap: 16,
  },
  speaker: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 1.2,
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
