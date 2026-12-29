import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useAppFonts } from "../lib/fonts";
import { AppStateProvider, useAppState } from "../lib/state";
import { useTheme } from "../lib/theme";

function NativeShell() {
  const { state } = useAppState();
  const palette = useTheme(state.settings.themePreference);

  return (
    <>
      <StatusBar style={palette.mode === "dark" ? "light" : "dark"} animated />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.bg },
          animation: Platform.OS === "ios" ? "default" : "fade_from_bottom",
          gestureEnabled: true,
          navigationBarColor: palette.bg,
          statusBarStyle: palette.mode === "dark" ? "light" : "dark",
        }}
      />
    </>
  );
}

export default function RootLayout() {
  useAppFonts();

  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <NativeShell />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
