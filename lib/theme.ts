import { Platform, useColorScheme } from "react-native";
import type { FontScale, ThemePreference } from "./types";

export interface Palette {
  mode: "light" | "dark";
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  rule: string;
  accent: string;
  onAccent: string;
}

export const LIGHT_PALETTE: Palette = {
  mode: "light",
  bg: "#F5F2EA",
  surface: "#EFECE2",
  ink: "#1B1B18",
  muted: "#54534B",
  rule: "#D6D1C4",
  accent: "#3D4F2F",
  onAccent: "#F5F2EA",
};

export const DARK_PALETTE: Palette = {
  mode: "dark",
  bg: "#0F100D",
  surface: "#161814",
  ink: "#EFECE4",
  muted: "#A5A296",
  rule: "#2A2D26",
  accent: "#8FA67A",
  onAccent: "#0F100D",
};

const WEB_CSS_PALETTE: Palette = {
  mode: "light",
  bg: "var(--anushasan-bg)",
  surface: "var(--anushasan-surface)",
  ink: "var(--anushasan-ink)",
  muted: "var(--anushasan-muted)",
  rule: "var(--anushasan-rule)",
  accent: "var(--anushasan-accent)",
  onAccent: "var(--anushasan-on-accent)",
};

export const FONT_FAMILIES =
  Platform.OS === "web"
    ? ({
        sanskrit: "NotoSerifDevanagari_400Regular, serif",
        serif: "Newsreader_400Regular, Georgia, serif",
        serifItalic: "Newsreader_400Regular_Italic, Georgia, serif",
        mono: "IBMPlexMono_400Regular, ui-monospace, monospace",
      } as const)
    : ({
        sanskrit: "NotoSerifDevanagari_400Regular",
        serif: "Newsreader_400Regular",
        serifItalic: "Newsreader_400Regular_Italic",
        mono: "IBMPlexMono_400Regular",
      } as const);

export const FONT_SCALE_MULTIPLIER: Readonly<Record<FontScale, number>> = {
  sm: 0.9,
  md: 1,
  lg: 1.15,
};

export function useTheme(override?: ThemePreference): Palette {
  const scheme = useColorScheme();
  if (Platform.OS === "web") {
    return WEB_CSS_PALETTE;
  }
  if (override === "dark") return DARK_PALETTE;
  if (override === "light") return LIGHT_PALETTE;
  return scheme === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
}
