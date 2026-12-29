import { StyleSheet, Text, View } from "react-native";
import { FONT_FAMILIES, useTheme } from "../lib/theme";

interface ChapterRingProps {
  chapter: number;
  progress: number;
  size?: number;
  completed?: boolean;
}

export function ChapterRing({ chapter, progress, size = 44, completed }: ChapterRingProps) {
  const palette = useTheme();
  const clamped = Math.max(0, Math.min(1, progress));
  const isCompleted = completed ?? clamped >= 1;
  const ringColor = isCompleted ? palette.gold : palette.accent;
  const stroke = 3;
  const half = size / 2;
  const rightDegrees = Math.min(clamped, 0.5) * 360 - 135;
  const leftDegrees = clamped > 0.5 ? (clamped - 0.5) * 360 - 135 : -135;

  return (
    <View style={[styles.outer, { width: size, height: size, borderRadius: half }]}>
      <View
        style={[
          styles.track,
          {
            width: size,
            height: size,
            borderRadius: half,
            borderWidth: stroke,
            borderColor: palette.pillBg,
          },
        ]}
      />

      {clamped > 0 ? (
        <View style={[styles.halfClipRight, { left: half, width: half, height: size }]}>
          <View
            style={[
              styles.arcCircle,
              {
                width: size,
                height: size,
                left: -half,
                borderRadius: half,
                borderWidth: stroke,
                borderTopColor: ringColor,
                borderRightColor: ringColor,
                borderBottomColor: "transparent",
                borderLeftColor: "transparent",
                transform: [{ rotate: `${rightDegrees}deg` }],
              },
            ]}
          />
        </View>
      ) : null}

      {clamped > 0.5 ? (
        <View style={[styles.halfClipLeft, { width: half, height: size }]}>
          <View
            style={[
              styles.arcCircle,
              {
                width: size,
                height: size,
                borderRadius: half,
                borderWidth: stroke,
                borderBottomColor: ringColor,
                borderLeftColor: ringColor,
                borderTopColor: "transparent",
                borderRightColor: "transparent",
                transform: [{ rotate: `${leftDegrees}deg` }],
              },
            ]}
          />
        </View>
      ) : null}

      <Text style={[styles.label, { color: ringColor }]}>{String(chapter)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  track: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  halfClipRight: {
    position: "absolute",
    top: 0,
    overflow: "hidden",
  },
  halfClipLeft: {
    position: "absolute",
    top: 0,
    left: 0,
    overflow: "hidden",
  },
  arcCircle: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  label: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 15,
    fontWeight: "600",
  },
});
