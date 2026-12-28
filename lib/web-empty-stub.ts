import type { ReactNode } from "react";

interface Props {
  children?: ReactNode;
}

function NoopComponent({ children }: Props): ReactNode {
  return children ?? null;
}

export function Screen(): ReactNode {
  return null;
}
export function ScreenContainer({ children }: Props): ReactNode {
  return children ?? null;
}
export function ScreenStack({ children }: Props): ReactNode {
  return children ?? null;
}
export function ScreenStackHeaderConfig(): ReactNode {
  return null;
}
export function ScreenStackHeaderLeftView({ children }: Props): ReactNode {
  return children ?? null;
}
export function ScreenStackHeaderRightView({ children }: Props): ReactNode {
  return children ?? null;
}
export function ScreenStackHeaderCenterView({ children }: Props): ReactNode {
  return children ?? null;
}
export function ScreenStackHeaderBackButtonImage(): ReactNode {
  return null;
}
export function ScreenStackHeaderSearchBarView(): ReactNode {
  return null;
}
export function SearchBar(): ReactNode {
  return null;
}
export function FullWindowOverlay({ children }: Props): ReactNode {
  return children ?? null;
}

export function enableScreens(): void {
  // No-op on web.
}
export function enableFreeze(): void {
  // No-op on web.
}
export function screensEnabled(): boolean {
  return false;
}
export function isNewBackTitleImplementation(): boolean {
  return false;
}
export function shouldUseActivityState(): boolean {
  return false;
}
export const featureFlags = {
  experiment: {} as Record<string, boolean>,
};

export function useHeaderHeight(): number {
  return 0;
}
export function useBottomTabBarHeight(): number {
  return 0;
}

export const Header = NoopComponent;
export const HeaderBackground = NoopComponent;
export const HeaderBackButton = NoopComponent;
export const HeaderTitle = NoopComponent;
export const HeaderShownContext = {
  Provider: NoopComponent,
  Consumer: NoopComponent,
};
export const HeaderHeightContext = {
  Provider: NoopComponent,
  Consumer: NoopComponent,
};
export const BottomTabBar = NoopComponent;
export const BottomTabView = NoopComponent;
export const BottomTabBarHeightContext = {
  Provider: NoopComponent,
  Consumer: NoopComponent,
};
export const Sitemap = NoopComponent;
export function getNavOptions(): Record<string, unknown> {
  return { headerShown: false };
}
export const LinkPreview = NoopComponent;
export const LinkPreviewContextProvider = NoopComponent;
export function useLinkPreviewContext(): {
  isStackAnimationDisabled: boolean;
  getOpenPreviewKey: () => undefined;
  setOpenPreviewKey: () => void;
} {
  return {
    isStackAnimationDisabled: true,
    getOpenPreviewKey: () => undefined,
    setOpenPreviewKey: () => {},
  };
}
export const PreviewRouteContext = {
  Provider: NoopComponent,
  Consumer: NoopComponent,
};
export function usePreviewInfo(): { isPreview: boolean } {
  return { isPreview: false };
}
export function useIsPreview(): boolean {
  return false;
}
export const HrefPreview = NoopComponent;
export function usePreviewActivationPath(): undefined {
  return undefined;
}
export function findPreviewActivationPath(): undefined {
  return undefined;
}
export const NativeLinkPreview = NoopComponent;
export const NativeLinkPreviewAction = NoopComponent;
export const NativeLinkPreviewContent = NoopComponent;
export const LinkZoomTransitionEnabler = NoopComponent;
export const LinkZoomTransitionSource = NoopComponent;
export const LinkZoomTransitionAlignmentRectDetector = NoopComponent;
export function useRequiredScreensBelow<T, U>(
  state: T,
  descriptors: U
): { state: T; descriptors: U } {
  return { state, descriptors };
}
export function createBaseStackProps(): Record<string, never> {
  return {};
}
export const Modal = NoopComponent;
export const Switch = NoopComponent;
export const Picker = NoopComponent;
export const CheckBox = NoopComponent;
export const RefreshControl = NoopComponent;
export const FlatList = NoopComponent;
export const SectionList = NoopComponent;
export const VirtualizedList = NoopComponent;
export const VirtualizedSectionList = NoopComponent;

export const Animated = {
  View: NoopComponent,
  Text: NoopComponent,
  ScrollView: NoopComponent,
  Image: NoopComponent,
  Value: class {
    value: number;
    constructor(v: number) {
      this.value = v;
    }
    setValue(v: number): void {
      this.value = v;
    }
    interpolate(): number {
      return this.value;
    }
  },
  ValueXY: class {
    x = 0;
    y = 0;
  },
  timing: () => ({ start: (cb?: () => void) => cb?.(), stop: () => {} }),
  spring: () => ({ start: (cb?: () => void) => cb?.(), stop: () => {} }),
  parallel: () => ({ start: (cb?: () => void) => cb?.(), stop: () => {} }),
  sequence: () => ({ start: (cb?: () => void) => cb?.(), stop: () => {} }),
  event: () => () => {},
  createAnimatedComponent: (c: unknown) => c,
};

const stubStandardNavigator = {
  type: "standard" as const,
  version: 1,
  NavigatorContent: NoopComponent,
};

export const createStandardBottomTabNavigator = stubStandardNavigator;
export const createStandardNativeStackNavigator = stubStandardNavigator;
export const createStandardDrawerNavigator = stubStandardNavigator;
export const createStandardMaterialTopTabNavigator = stubStandardNavigator;
export const createStandardExperimentalStackNavigator = stubStandardNavigator;

export const Stack = NoopComponent;
export const Tabs = NoopComponent;
export const Drawer = NoopComponent;
export const TopTabs = NoopComponent;
export const JSStack = NoopComponent;
export const ExperimentalStack = NoopComponent;
export function useSitemap(): null {
  return null;
}
export function isNativeTabTrigger(): boolean {
  return false;
}
export function convertTabPropsToOptions(): Record<string, never> {
  return {};
}
export function disableZoomTransition(): void {
  // No-op on web.
}
export const LinkAppleZoom = NoopComponent;
export const LinkAppleZoomTarget = NoopComponent;
export const ZoomTransitionEnabler = NoopComponent;
export const ZoomTransitionContextProvider = NoopComponent;
export const ZoomTransitionSourceContextProvider = NoopComponent;
export const ZoomTransitionTargetContextProvider = NoopComponent;
export function useZoomHref<T>(props: { href: T }): T {
  return props.href;
}
export function usePreventZoomTransitionDismissal(): void {
  // No-op on web.
}
export const ImageLoader = {
  load: () => 0,
  abort: () => {},
  has: () => false,
  getSize: () => {},
  prefetch: () => Promise.resolve(false),
  queryCache: () => Promise.resolve({}),
};
const linear = (t: number): number => t;
export const Easing = {
  linear,
  ease: linear,
  quad: linear,
  cubic: linear,
  poly: () => linear,
  sin: linear,
  circle: linear,
  exp: linear,
  elastic: () => linear,
  back: () => linear,
  bounce: linear,
  bezier: () => linear,
  in: (fn: (t: number) => number) => fn,
  out: (fn: (t: number) => number) => fn,
  inOut: (fn: (t: number) => number) => fn,
};
export const Alert = { alert: () => {} };
export const BackHandler = {
  exitApp: () => {},
  addEventListener: () => ({ remove: () => {} }),
  removeEventListener: () => {},
};
export const Clipboard = { getString: () => Promise.resolve(""), setString: () => {} };
export const Vibration = { vibrate: () => {}, cancel: () => {} };
export const Share = { share: () => Promise.resolve({ action: "dismissedAction" }) };
export const LayoutAnimation = {
  configureNext: () => {},
  create: () => ({}),
  Types: {},
  Properties: {},
  Presets: { easeInEaseOut: {}, linear: {}, spring: {} },
};

export const SafeAreaProvider = NoopComponent;
export const SafeAreaView = NoopComponent;
export const SafeAreaListener = NoopComponent;
export const SafeAreaInsetsContext = {
  Provider: NoopComponent,
  Consumer: NoopComponent,
};
export const SafeAreaFrameContext = {
  Provider: NoopComponent,
  Consumer: NoopComponent,
};
export const initialWindowMetrics = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
};
export function useSafeAreaInsets(): { top: number; right: number; bottom: number; left: number } {
  return { top: 0, right: 0, bottom: 0, left: 0 };
}
export function useSafeAreaFrame(): { x: number; y: number; width: number; height: number } {
  return { x: 0, y: 0, width: 0, height: 0 };
}
export function TabRouter(): Record<string, never> {
  return {};
}
export const TabActions = {
  jumpTo: () => ({}),
  replace: () => ({}),
};
export function ensureStateHistory<T>(state: T): T {
  return state;
}
export function DrawerRouter(): Record<string, never> {
  return {};
}
export const DrawerActions = {
  openDrawer: () => ({}),
  closeDrawer: () => ({}),
  toggleDrawer: () => ({}),
  jumpTo: () => ({}),
};

export function createBottomTabNavigator(): null {
  return null;
}
export function createNativeStackNavigator(): null {
  return null;
}
export function NativeStackView(): ReactNode {
  return null;
}

export function isLocaleRTL(): boolean {
  return false;
}
export const Head = Object.assign(({ children }: Props): ReactNode => children ?? null, {
  Provider: NoopComponent,
});
export function useDomComponentNavigation(): void {
  // No-op on web.
}
export function maybeHideSplashScreen(): void {
  // No-op on web.
}
export function cancelSplashScreenAnimationFrame(): void {
  // No-op on web.
}
export function hide(): void {
  // No-op on web.
}
export function hideAsync(): Promise<void> {
  return Promise.resolve();
}
export function preventAutoHideAsync(): Promise<void> {
  return Promise.resolve();
}
export function _internal_preventAutoHideAsync(): Promise<boolean> {
  return Promise.resolve(false);
}
export function _internal_maybeHideAsync(): Promise<boolean> {
  return Promise.resolve(false);
}
export function validate(): void {
  // Dev-only StyleSheet validator; no-op in web bundle.
}

const defaultExport = Head;
export default defaultExport;
