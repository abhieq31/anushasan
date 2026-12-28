import type { ReactNode } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";
import { useTheme } from "../lib/theme";

interface PageShellProps {
  children: ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: palette.bg }]}
      contentContainerStyle={styles.contentContainer}
    >
      <View
        style={[styles.main, isWeb ? styles.mainWeb : undefined]}
        accessibilityRole={isWeb ? undefined : "none"}
        {...(isWeb ? ({ role: "main" } as Record<string, string>) : {})}
      >
        {children}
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
    paddingTop: 28,
    paddingBottom: 56,
  },
  main: {
    width: "100%",
    maxWidth: 680,
  },
  mainWeb: {
    minHeight: "100%",
  },
});
