import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../lib/theme";

interface SacredHaloProps {
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Pure React Native geometric celestial mandala watermark (zero SVG/image dependencies).
 * Strictly decorative: hidden from screen readers and pointer hit-testing.
 */
export function SacredHalo({ size = 180, color, style }: SacredHaloProps) {
  const palette = useTheme();
  const strokeColor = color ?? palette.halo;
  const ringMid = Math.round(size * 0.72);
  const ringInner = Math.round(size * 0.42);
  const squareSize = Math.round(size * 0.52);
  const bindu = 6;
  const isWeb = Platform.OS === "web";

  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      {...(isWeb ? ({ "aria-hidden": true } as Record<string, boolean>) : {})}
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.shape,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: strokeColor,
          },
        ]}
      />
      <View
        style={[
          styles.shape,
          {
            width: ringMid,
            height: ringMid,
            borderRadius: ringMid / 2,
            borderColor: strokeColor,
          },
        ]}
      />
      <View
        style={[
          styles.shape,
          {
            width: squareSize,
            height: squareSize,
            borderColor: strokeColor,
          },
        ]}
      />
      <View
        style={[
          styles.shape,
          {
            width: squareSize,
            height: squareSize,
            borderColor: strokeColor,
            transform: [{ rotate: "45deg" }],
          },
        ]}
      />
      <View
        style={[
          styles.shape,
          {
            width: ringInner,
            height: ringInner,
            borderRadius: ringInner / 2,
            borderColor: strokeColor,
          },
        ]}
      />
      <View
        style={{
          width: bindu,
          height: bindu,
          borderRadius: bindu / 2,
          borderWidth: 1,
          borderColor: strokeColor,
          backgroundColor: "transparent",
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  shape: {
    position: "absolute",
    borderWidth: 1,
    backgroundColor: "transparent",
  },
});
