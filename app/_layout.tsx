import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useAppFonts } from "../lib/fonts";
import { useTheme } from "../lib/theme";

export default function RootLayout() {
  useAppFonts();
  const palette = useTheme();

  return (
    <SafeAreaProvider>
      <StatusBar style={palette.mode === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.bg },
        }}
      />
    </SafeAreaProvider>
  );
}
