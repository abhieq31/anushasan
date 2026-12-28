const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const stubPath = path.resolve(__dirname, "lib/web-empty-stub.ts");
const cssSheetShimPath = path.resolve(__dirname, "lib/web-css-sheet.ts");
const webEntryPath = path.resolve(__dirname, "lib/web-entry.ts");

const WEB_STUB_PATTERNS = [
  /^react-native-screens(?:\/.*)?$/,
  /^react-native-safe-area-context(?:\/.*)?$/,
  /^expo-router\/build\/react-navigation\/routers\/(?:TabRouter|DrawerRouter)(?:\.js)?$/,
  /^expo-router\/build\/react-navigation\/bottom-tabs(?:\/.*)?$/,
  /^expo-router\/build\/react-navigation\/native-stack(?:\/.*)?$/,
  /^expo-router\/build\/fork\/native-stack(?:\/.*)?$/,
  /^expo-router\/build\/layouts\/stack-utils(?:\/.*)?$/,
  /^expo-router\/build\/layouts\/(?:Tabs|TabsClient|Stack|JSStack|Drawer|DrawerClient|TopTabs|TopTabsClient)(?:\.js)?$/,
  /^expo-router\/build\/layouts\/experimental-stack(?:\/.*)?$/,
  /^expo-router\/build\/native-tabs(?:\/.*)?$/,
  /^expo-router\/build\/react-navigation\/elements(?:\/.*)?$/,
  /^expo-router\/build\/link\/preview(?:\/.*)?$/,
  /^expo-router\/build\/link\/zoom(?:\/.*)?$/,
  /^expo-router\/build\/views\/(?:Sitemap|useSitemap)(?:\.js)?$/,
];

const WEB_STUB_PATH_FRAGMENTS = [
  "/node_modules/react-native-screens/",
  "/node_modules/react-native-safe-area-context/",
  "/node_modules/expo-router/build/react-navigation/routers/TabRouter.js",
  "/node_modules/expo-router/build/react-navigation/routers/DrawerRouter.js",
  "/node_modules/expo-router/build/react-navigation/bottom-tabs/",
  "/node_modules/expo-router/build/react-navigation/native-stack/",
  "/node_modules/expo-router/build/fork/native-stack/",
  "/node_modules/expo-router/build/layouts/stack-utils/",
  "/node_modules/expo-router/build/layouts/Tabs.js",
  "/node_modules/expo-router/build/layouts/TabsClient.js",
  "/node_modules/expo-router/build/layouts/Stack.js",
  "/node_modules/expo-router/build/layouts/JSStack.js",
  "/node_modules/expo-router/build/layouts/Drawer.js",
  "/node_modules/expo-router/build/layouts/DrawerClient.js",
  "/node_modules/expo-router/build/layouts/TopTabs.js",
  "/node_modules/expo-router/build/layouts/TopTabsClient.js",
  "/node_modules/expo-router/build/layouts/experimental-stack/",
  "/node_modules/expo-router/build/native-tabs/",
  "/node_modules/expo-router/build/react-navigation/elements/",
  "/node_modules/expo-router/build/link/preview/",
  "/node_modules/expo-router/build/link/zoom/",
  "/node_modules/expo-router/build/views/Sitemap.js",
  "/node_modules/expo-router/build/views/useSitemap.js",
  "/node_modules/expo-router/build/head/index.js",
  "/node_modules/expo-router/build/head/ExpoHead.js",
  "/node_modules/expo-router/build/domComponents/useDomComponentNavigation.js",
  "/node_modules/expo-router/build/utils/splash.js",
  "/node_modules/expo-router/build/views/Splash.js",
  "/node_modules/react-native-web/dist/cjs/modules/useLocale/isLocaleRTL.js",
  "/node_modules/react-native-web/dist/modules/useLocale/isLocaleRTL.js",
  "/node_modules/react-native-web/dist/cjs/exports/StyleSheet/validate.js",
  "/node_modules/react-native-web/dist/exports/StyleSheet/validate.js",
  "/node_modules/react-native-web/dist/cjs/exports/AccessibilityInfo/",
  "/node_modules/react-native-web/dist/exports/AccessibilityInfo/",
  "/node_modules/react-native-web/dist/cjs/exports/AppState/",
  "/node_modules/react-native-web/dist/exports/AppState/",
  "/node_modules/react-native-web/dist/cjs/exports/InteractionManager/",
  "/node_modules/react-native-web/dist/exports/InteractionManager/",
  "/node_modules/react-native-web/dist/cjs/exports/DeviceEventEmitter/",
  "/node_modules/react-native-web/dist/exports/DeviceEventEmitter/",
  "/node_modules/react-native-web/dist/cjs/exports/NativeEventEmitter/",
  "/node_modules/react-native-web/dist/exports/NativeEventEmitter/",
  "/node_modules/react-native-web/dist/cjs/exports/AssetRegistry/",
  "/node_modules/react-native-web/dist/exports/AssetRegistry/",
  "/node_modules/react-native-web/dist/cjs/vendor/react-native/Animated/",
  "/node_modules/react-native-web/dist/vendor/react-native/Animated/",
  "/node_modules/react-native-web/dist/cjs/exports/Animated/",
  "/node_modules/react-native-web/dist/exports/Animated/",
  "/node_modules/react-native-web/dist/cjs/vendor/react-native/VirtualizedList/",
  "/node_modules/react-native-web/dist/vendor/react-native/VirtualizedList/",
  "/node_modules/react-native-web/dist/cjs/vendor/react-native/FlatList/",
  "/node_modules/react-native-web/dist/vendor/react-native/FlatList/",
  "/node_modules/react-native-web/dist/cjs/vendor/react-native/SectionList/",
  "/node_modules/react-native-web/dist/vendor/react-native/SectionList/",
  "/node_modules/react-native-web/dist/cjs/vendor/react-native/VirtualizedSectionList/",
  "/node_modules/react-native-web/dist/vendor/react-native/VirtualizedSectionList/",
  "/node_modules/react-native-web/dist/cjs/exports/FlatList/",
  "/node_modules/react-native-web/dist/exports/FlatList/",
  "/node_modules/react-native-web/dist/cjs/exports/SectionList/",
  "/node_modules/react-native-web/dist/exports/SectionList/",
  "/node_modules/react-native-web/dist/cjs/exports/VirtualizedList/",
  "/node_modules/react-native-web/dist/exports/VirtualizedList/",
  "/node_modules/react-native-web/dist/cjs/exports/Modal/",
  "/node_modules/react-native-web/dist/exports/Modal/",
  "/node_modules/react-native-web/dist/cjs/exports/Switch/",
  "/node_modules/react-native-web/dist/exports/Switch/",
  "/node_modules/react-native-web/dist/cjs/exports/Picker/",
  "/node_modules/react-native-web/dist/exports/Picker/",
  "/node_modules/react-native-web/dist/cjs/exports/CheckBox/",
  "/node_modules/react-native-web/dist/exports/CheckBox/",
  "/node_modules/react-native-web/dist/cjs/exports/RefreshControl/",
  "/node_modules/react-native-web/dist/exports/RefreshControl/",
  "/node_modules/react-native-web/dist/cjs/exports/Image/",
  "/node_modules/react-native-web/dist/exports/Image/",
  "/node_modules/react-native-web/dist/cjs/exports/ImageBackground/",
  "/node_modules/react-native-web/dist/exports/ImageBackground/",
  "/node_modules/react-native-web/dist/cjs/modules/ImageLoader/",
  "/node_modules/react-native-web/dist/modules/ImageLoader/",
  "/node_modules/react-native-web/dist/cjs/exports/Touchable/",
  "/node_modules/react-native-web/dist/exports/Touchable/",
  "/node_modules/react-native-web/dist/cjs/exports/TouchableHighlight/",
  "/node_modules/react-native-web/dist/exports/TouchableHighlight/",
  "/node_modules/react-native-web/dist/cjs/exports/TouchableOpacity/",
  "/node_modules/react-native-web/dist/exports/TouchableOpacity/",
  "/node_modules/react-native-web/dist/cjs/exports/TouchableWithoutFeedback/",
  "/node_modules/react-native-web/dist/exports/TouchableWithoutFeedback/",
  "/node_modules/react-native-web/dist/cjs/exports/TouchableNativeFeedback/",
  "/node_modules/react-native-web/dist/exports/TouchableNativeFeedback/",
  "/node_modules/react-native-web/dist/cjs/exports/Button/",
  "/node_modules/react-native-web/dist/exports/Button/",
  "/node_modules/react-native-web/dist/cjs/exports/ActivityIndicator/",
  "/node_modules/react-native-web/dist/exports/ActivityIndicator/",
  "/node_modules/react-native-web/dist/cjs/exports/ProgressBar/",
  "/node_modules/react-native-web/dist/exports/ProgressBar/",
  "/node_modules/react-native-web/dist/cjs/exports/KeyboardAvoidingView/",
  "/node_modules/react-native-web/dist/exports/KeyboardAvoidingView/",
  "/node_modules/react-native-web/dist/cjs/exports/InputAccessoryView/",
  "/node_modules/react-native-web/dist/exports/InputAccessoryView/",
  "/node_modules/react-native-web/dist/cjs/exports/StatusBar/",
  "/node_modules/react-native-web/dist/exports/StatusBar/",
  "/node_modules/react-native-web/dist/cjs/exports/Alert/",
  "/node_modules/react-native-web/dist/exports/Alert/",
  "/node_modules/react-native-web/dist/cjs/exports/BackHandler/",
  "/node_modules/react-native-web/dist/exports/BackHandler/",
  "/node_modules/react-native-web/dist/cjs/exports/Clipboard/",
  "/node_modules/react-native-web/dist/exports/Clipboard/",
  "/node_modules/react-native-web/dist/cjs/exports/Vibration/",
  "/node_modules/react-native-web/dist/exports/Vibration/",
  "/node_modules/react-native-web/dist/cjs/exports/Share/",
  "/node_modules/react-native-web/dist/exports/Share/",
  "/node_modules/react-native-web/dist/cjs/exports/YellowBox/",
  "/node_modules/react-native-web/dist/exports/YellowBox/",
  "/node_modules/react-native-web/dist/cjs/exports/LogBox/",
  "/node_modules/react-native-web/dist/exports/LogBox/",
  "/node_modules/react-native-web/dist/cjs/exports/LayoutAnimation/",
  "/node_modules/react-native-web/dist/exports/LayoutAnimation/",
  "/node_modules/react-native-web/dist/cjs/exports/Easing/",
  "/node_modules/react-native-web/dist/exports/Easing/",
];

const defaultResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === "web") {
    for (const pattern of WEB_STUB_PATTERNS) {
      if (pattern.test(moduleName)) {
        return { type: "sourceFile", filePath: stubPath };
      }
    }
    const resolved = defaultResolveRequest
      ? defaultResolveRequest(context, moduleName, platform)
      : context.resolveRequest(context, moduleName, platform);
    if (resolved && resolved.type === "sourceFile") {
      const normalized = resolved.filePath.split(path.sep).join("/");
      const isNodeEnv =
        context.customResolverOptions &&
        context.customResolverOptions.environment === "node";
      if (!isNodeEnv && normalized.endsWith("/node_modules/expo-router/entry-classic.js")) {
        return { type: "sourceFile", filePath: webEntryPath };
      }
      if (
        normalized.includes(
          "/node_modules/react-native-web/dist/cjs/exports/StyleSheet/dom/createOrderedCSSStyleSheet.js"
        ) ||
        normalized.includes(
          "/node_modules/react-native-web/dist/exports/StyleSheet/dom/createOrderedCSSStyleSheet.js"
        )
      ) {
        return { type: "sourceFile", filePath: cssSheetShimPath };
      }
      for (const fragment of WEB_STUB_PATH_FRAGMENTS) {
        if (normalized.includes(fragment)) {
          return { type: "sourceFile", filePath: stubPath };
        }
      }
    }
    return resolved;
  }
  return defaultResolveRequest
    ? defaultResolveRequest(context, moduleName, platform)
    : context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
