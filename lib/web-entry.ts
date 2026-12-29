/* eslint-disable @typescript-eslint/no-require-imports */
import "@expo/metro-runtime";
import type { ComponentType } from "react";

interface QualifiedEntryModule {
  App: ComponentType;
}

interface RenderRootModule {
  renderRootComponent: (component: ComponentType) => void;
}

/**
 * Web-only entry point replacing expo-router/entry-classic.js.
 * Breaks synchronous module initialization into short macrotask slices so the
 * main thread stays responsive while hydrating pre-rendered static HTML.
 */
function bootChunked(): void {
  const steps: readonly (() => void)[] = [
    () => {
      require("scheduler");
    },
    () => {
      require("react");
    },
    () => {
      require("react-dom");
    },
    () => {
      require("react-dom/client");
    },
    () => {
      require("react-native-web/dist/exports/StyleSheet");
    },
    () => {
      require("react-native-web/dist/modules/createDOMProps");
    },
    () => {
      require("react-native-web/dist/exports/View");
    },
    () => {
      require("react-native-web/dist/exports/Text");
    },
    () => {
      require("react-native-web/dist/exports/TextInput");
    },
    () => {
      require("react-native-web/dist/exports/ScrollView");
    },
    () => {
      require("react-native-web/dist/exports/Pressable");
    },
    () => {
      require("react-native");
    },
    () => {
      require("expo-router/build/react-navigation/native");
    },
    () => {
      require("expo-router/build/fork/NavigationContainer");
    },
    () => {
      require("expo-router/build/global-state/useStore");
    },
    () => {
      require("expo-router/build/ExpoRoot");
    },
    () => {
      require("./theme");
    },
    () => {
      require("./storage");
    },
    () => {
      require("./gita-catalog");
    },
    () => {
      require("./state");
    },
    () => {
      require("../components/Icons");
    },
    () => {
      require("../components/SacredHalo");
    },
    () => {
      require("../components/ChapterRing");
    },
    () => {
      require("../components/PageShell");
    },
    () => {
      require("../components/ChaptersHome");
    },
    () => {
      require("expo-router/build/qualified-entry");
    },
    () => {
      require("expo-router/build/renderRootComponent");
    },
    () => {
      const { App } = require("expo-router/build/qualified-entry") as QualifiedEntryModule;
      const { renderRootComponent } =
        require("expo-router/build/renderRootComponent") as RenderRootModule;
      renderRootComponent(App);
    },
  ];

  if (typeof window === "undefined") {
    for (const step of steps) {
      step();
    }
    return;
  }

  let index = 0;
  const runNext = (): void => {
    const step = steps[index];
    if (!step) return;
    index += 1;
    step();
    if (index < steps.length) {
      window.setTimeout(runNext, 0);
    }
  };

  window.setTimeout(runNext, 0);
}

bootChunked();
