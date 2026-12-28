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
      require("react-dom/client");
    },
    () => {
      require("react-native");
    },
    () => {
      require("expo-router/build/ExpoRoot");
    },
    () => {
      require("expo-router/build/qualified-entry");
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
