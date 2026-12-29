import { createContext, useContext } from "react";
import { Platform, useColorScheme } from "react-native";
import type { FontScale, ThemePreference } from "./types";

export const ThemePreferenceContext = createContext<ThemePreference>("dark");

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
  gold: string;
  halo: string;
  onAccent: string;
}

export const DARK_PALETTE: Palette = {
  mode: "dark",
  bg: "#030508",
  surface: "#101620",
  surfaceElevated: "#182130",
  featuredBg: "#0B1E2D",
  pillBg: "#122B3E",
  ink: "#F4F7FB",
  muted: "#9AA8BA",
  rule: "#223042",
  accent: "#4CC9FF",
  gold: "#F5C469",
  halo: "rgba(76, 201, 255, 0.14)",
  onAccent: "#03131D",
};

export const LIGHT_PALETTE: Palette = {
  mode: "light",
  bg: "#F6F4EE",
  surface: "#FFFFFF",
  surfaceElevated: "#ECEAE2",
  featuredBg: "#EAF3F9",
  pillBg: "#DCECF7",
  ink: "#12161C",
  muted: "#4F5965",
  rule: "#D8D6CE",
  accent: "#035C8E",
  gold: "#7A5208",
  halo: "rgba(3, 92, 142, 0.11)",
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
  gold: "var(--bg-gold)",
  halo: "var(--bg-halo)",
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
  const contextPref = useContext(ThemePreferenceContext);
  if (Platform.OS === "web") {
    return WEB_CSS_PALETTE;
  }
  const pref = override ?? contextPref;
  if (pref === "light") return LIGHT_PALETTE;
  if (pref === "dark") return DARK_PALETTE;
  return scheme === "light" ? LIGHT_PALETTE : DARK_PALETTE;
}
