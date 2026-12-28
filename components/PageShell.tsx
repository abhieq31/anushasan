import { Link } from "expo-router";
import type { ReactNode } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { FONT_FAMILIES, useTheme } from "../lib/theme";

interface PageShellProps {
  children: ReactNode;
}

const PRIMARY_LINKS: readonly { href: "/" | "/chapters" | "/sandesh" | "/record" | "/settings"; label: string }[] = [
  { href: "/", label: "Today" },
  { href: "/chapters", label: "Gita" },
  { href: "/sandesh", label: "Sandesh" },
  { href: "/record", label: "Record" },
  { href: "/settings", label: "Settings" },
];

export function PageShell({ children }: PageShellProps) {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: palette.bg }]}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.frame}>
        <View
          style={[styles.header, { borderBottomColor: palette.rule }]}
          {...(isWeb
            ? ({ role: "banner" } as Record<string, string>)
            : {})}
        >
          <Link href="/" accessibilityRole="link" style={styles.brandLink}>
            <Text style={[styles.brand, { color: palette.ink }]}>ANUSHASAN</Text>
          </Link>
          <View
            style={styles.nav}
            {...(isWeb
              ? ({ role: "navigation", "aria-label": "Primary" } as Record<string, string>)
              : {})}
          >
            {PRIMARY_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                accessibilityRole="link"
                style={[styles.navItem, { color: palette.muted }]}
              >
                {item.label}
              </Link>
            ))}
          </View>
        </View>

        <View
          style={[styles.main, isWeb ? styles.mainWeb : undefined]}
          accessibilityRole={isWeb ? undefined : "none"}
          {...(isWeb ? ({ role: "main" } as Record<string, string>) : {})}
        >
          {children}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 64,
  },
  frame: {
    width: "100%",
    maxWidth: 720,
  },
  header: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    paddingBottom: 6,
    marginBottom: 22,
    gap: 4,
  },
  brandLink: {
    minHeight: 44,
    justifyContent: "center",
    paddingRight: 12,
    paddingVertical: 10,
  },
  brand: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    letterSpacing: 2.2,
  },
  nav: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 4,
  },
  navItem: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    minHeight: 44,
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  main: {
    width: "100%",
  },
  mainWeb: {
    minHeight: "100%",
  },
});
