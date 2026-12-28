import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useAppFonts } from "../lib/fonts";
import { AppStateProvider, useAppState } from "../lib/state";
import { useTheme } from "../lib/theme";

function NativeShell() {
  const { state } = useAppState();
  const palette = useTheme(state.settings.themePreference);

  return (
    <>
      <StatusBar style={palette.mode === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.bg },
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
