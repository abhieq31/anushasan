import { Link } from "expo-router";
import type { ReactNode } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import { AskIcon, CalendarIcon, HomeIcon } from "./Icons";

interface PageShellProps {
  children: ReactNode;
  activeTab?: "home" | "daily" | "gitask";
  hideBottomBar?: boolean;
}

export function PageShell({ children, activeTab = "home", hideBottomBar = false }: PageShellProps) {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const insets = useSafeAreaInsets();
  const bottomInset = isWeb ? 0 : insets.bottom;
  const topInset = isWeb ? 0 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: palette.bg, paddingTop: topInset }]}>
      <ScrollView
        style={[styles.scroll, { backgroundColor: palette.bg }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        {...(Platform.OS === "ios" ? { automaticallyAdjustKeyboardInsets: true } : {})}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: (hideBottomBar ? 112 : 96) + bottomInset },
        ]}
      >
        <View
          style={[styles.frame, isWeb ? styles.mainWeb : undefined]}
          accessibilityRole={isWeb ? undefined : "none"}
          {...(isWeb ? ({ role: "main" } as Record<string, string>) : {})}
        >
          {children}
        </View>
      </ScrollView>

      {!hideBottomBar ? (
        <View
          style={[
            styles.tabBarOuter,
            isWeb ? styles.tabBarWeb : undefined,
            {
              backgroundColor: palette.bg,
              borderTopColor: palette.rule,
              paddingBottom: Math.max(8, bottomInset),
            },
          ]}
          {...(isWeb
            ? ({ role: "navigation", "aria-label": "Main navigation" } as Record<string, string>)
            : { accessibilityRole: "tablist" })}
        >
          <View style={styles.tabBarInner}>
            <Link
              href="/"
              accessibilityRole="link"
              accessibilityLabel="Home"
              {...(isWeb && activeTab === "home"
                ? ({ "aria-current": "page" } as Record<string, string>)
                : {})}
              style={styles.tabLink}
            >
              <View style={styles.tabItem}>
                <View
                  style={[
                    styles.tabPill,
                    {
                      backgroundColor:
                        activeTab === "home" ? palette.surfaceElevated : "transparent",
                      borderColor: activeTab === "home" ? palette.rule : "transparent",
                    },
                  ]}
                >
                  <HomeIcon
                    color={activeTab === "home" ? palette.ink : palette.muted}
                    filled={activeTab === "home"}
                    cutoutColor={palette.surfaceElevated}
                  />
                </View>
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: activeTab === "home" ? palette.ink : palette.muted,
                      fontWeight: activeTab === "home" ? "600" : "400",
                    },
                  ]}
                >
                  Home
                </Text>
              </View>
            </Link>

            <Link
              href="/daily"
              accessibilityRole="link"
              accessibilityLabel="Daily"
              {...(isWeb && activeTab === "daily"
                ? ({ "aria-current": "page" } as Record<string, string>)
                : {})}
              style={styles.tabLink}
            >
              <View style={styles.tabItem}>
                <View
                  style={[
                    styles.tabPill,
                    {
                      backgroundColor:
                        activeTab === "daily" ? palette.surfaceElevated : "transparent",
                      borderColor: activeTab === "daily" ? palette.rule : "transparent",
                    },
                  ]}
                >
                  <CalendarIcon
                    color={activeTab === "daily" ? palette.ink : palette.muted}
                    filled={activeTab === "daily"}
                  />
                </View>
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: activeTab === "daily" ? palette.ink : palette.muted,
                      fontWeight: activeTab === "daily" ? "600" : "400",
                    },
                  ]}
                >
                  Daily
                </Text>
              </View>
            </Link>

            <Link
              href="/gitask"
              accessibilityRole="link"
              accessibilityLabel="GitAsk"
              {...(isWeb && activeTab === "gitask"
                ? ({ "aria-current": "page" } as Record<string, string>)
                : {})}
              style={styles.tabLink}
            >
              <View style={styles.tabItem}>
                <View
                  style={[
                    styles.tabPill,
                    {
                      backgroundColor:
                        activeTab === "gitask" ? palette.surfaceElevated : "transparent",
                      borderColor: activeTab === "gitask" ? palette.rule : "transparent",
                    },
                  ]}
                >
                  <AskIcon
                    color={activeTab === "gitask" ? palette.ink : palette.muted}
                    filled={activeTab === "gitask"}
                    cutoutColor={palette.surfaceElevated}
                  />
                </View>
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: activeTab === "gitask" ? palette.ink : palette.muted,
                      fontWeight: activeTab === "gitask" ? "600" : "400",
                    },
                  ]}
                >
                  GitAsk
                </Text>
              </View>
            </Link>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: "100%",
  },
  scroll: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  frame: {
    width: "100%",
    maxWidth: 680,
  },
  mainWeb: {
    minHeight: "100%",
  },
  tabBarOuter: {
    borderTopWidth: 1,
    paddingTop: 8,
    width: "100%",
    alignItems: "center",
  },
  tabBarWeb: {
    position: "fixed" as "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 40,
  },
  tabBarInner: {
    width: "100%",
    maxWidth: 680,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  tabLink: {
    flex: 1,
    minWidth: 84,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  tabPill: {
    width: 60,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tabLabel: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 12,
  },
});
