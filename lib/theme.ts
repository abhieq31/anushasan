import { Platform, useColorScheme } from "react-native";
import type { FontScale, ThemePreference } from "./types";

export interface Palette {
  mode: "light" | "dark";
  bg: string;
  surface: string;
  surfaceElevated: string;
  featuredBg: string;
  pillBg: string;
  ink: string;
  muted: string;
  rule: string;
  accent: string;
  onAccent: string;
}

export const DARK_PALETTE: Palette = {
  mode: "dark",
  bg: "#000000",
  surface: "#1C1D1F",
  surfaceElevated: "#26282B",
  featuredBg: "#0F2734",
  pillBg: "#163342",
  ink: "#F5F6F8",
  muted: "#9EA3AB",
  rule: "#2C2E33",
  accent: "#38BDF8",
  onAccent: "#04121A",
};

export const LIGHT_PALETTE: Palette = {
  mode: "light",
  bg: "#F5F7FA",
  surface: "#FFFFFF",
  surfaceElevated: "#E8EEF4",
  featuredBg: "#E6F4FB",
  pillBg: "#DCEEF8",
  ink: "#111315",
  muted: "#525860",
  rule: "#DDE3EA",
  accent: "#026AA2",
  onAccent: "#FFFFFF",
};

const WEB_CSS_PALETTE: Palette = {
  mode: "dark",
  bg: "var(--bg-bg)",
  surface: "var(--bg-surface)",
  surfaceElevated: "var(--bg-surface-elevated)",
  featuredBg: "var(--bg-featured)",
  pillBg: "var(--bg-pill)",
  ink: "var(--bg-ink)",
  muted: "var(--bg-muted)",
  rule: "var(--bg-rule)",
  accent: "var(--bg-accent)",
  onAccent: "var(--bg-on-accent)",
};

export const FONT_FAMILIES =
  Platform.OS === "web"
    ? ({
        ui: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        sanskrit: "Newsreader_400Regular, Georgia, serif",
        serif: "Newsreader_400Regular, Georgia, serif",
        serifItalic: "Newsreader_400Regular_Italic, Georgia, serif",
        mono: "IBMPlexMono_400Regular, ui-monospace, monospace",
      } as const)
    : ({
        ui: undefined,
        sanskrit: "Newsreader_400Regular",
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
  if (override === "light") return LIGHT_PALETTE;
  if (override === "dark") return DARK_PALETTE;
  return scheme === "light" ? LIGHT_PALETTE : DARK_PALETTE;
}
