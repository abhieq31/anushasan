import { Slot } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import { AppStateProvider } from "../lib/state";
import { useTheme } from "../lib/theme";

export default function RootLayoutWeb() {
  const palette = useTheme();

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }
    let timerId: number | undefined;
    const registerSw = (): void => {
      timerId = window.setTimeout(() => {
        void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
          // Registration can fail on non-HTTPS non-localhost origins or restricted contexts.
        });
      }, 120);
    };
    if (document.readyState === "complete") {
      registerSw();
      return () => {
        if (timerId !== undefined) window.clearTimeout(timerId);
      };
    }
    window.addEventListener("load", registerSw, { once: true });
    return () => {
      window.removeEventListener("load", registerSw);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, []);

  return (
    <AppStateProvider>
      <View style={{ flex: 1, minHeight: "100%", backgroundColor: palette.bg }}>
        <Slot />
      </View>
    </AppStateProvider>
  );
}
