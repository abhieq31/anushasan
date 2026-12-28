import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import type { PropsWithChildren } from "react";
import { getServerExportDateKey } from "../lib/ssr-date";

const BASE_CSS = `
@font-face {
  font-family: "Newsreader_400Regular";
  src: url("/fonts/Newsreader_400Regular.ttf") format("truetype");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Newsreader_400Regular_Italic";
  src: url("/fonts/Newsreader_400Regular_Italic.ttf") format("truetype");
  font-weight: 400;
  font-style: italic;
  font-display: swap;
}
@font-face {
  font-family: "IBMPlexMono_400Regular";
  src: url("/fonts/IBMPlexMono_400Regular.ttf") format("truetype");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
:root {
  color-scheme: dark;
  --bg-bg: #000000;
  --bg-surface: #1C1D1F;
  --bg-surface-elevated: #26282B;
  --bg-featured: #0F2734;
  --bg-pill: #163342;
  --bg-ink: #F5F6F8;
  --bg-muted: #9EA3AB;
  --bg-rule: #2C2E33;
  --bg-accent: #38BDF8;
  --bg-on-accent: #04121A;
}
html[data-theme="light"] {
  color-scheme: light;
  --bg-bg: #F5F7FA;
  --bg-surface: #FFFFFF;
  --bg-surface-elevated: #E8EEF4;
  --bg-featured: #E6F4FB;
  --bg-pill: #DCEEF8;
  --bg-ink: #111315;
  --bg-muted: #525860;
  --bg-rule: #DDE3EA;
  --bg-accent: #026AA2;
  --bg-on-accent: #FFFFFF;
}
html[data-theme="dark"] {
  color-scheme: dark;
  --bg-bg: #000000;
  --bg-surface: #1C1D1F;
  --bg-surface-elevated: #26282B;
  --bg-featured: #0F2734;
  --bg-pill: #163342;
  --bg-ink: #F5F6F8;
  --bg-muted: #9EA3AB;
  --bg-rule: #2C2E33;
  --bg-accent: #38BDF8;
  --bg-on-accent: #04121A;
}
*, *::before, *::after {
  box-sizing: border-box;
}
html, body, #root {
  margin: 0;
  padding: 0;
  min-height: 100%;
  background-color: var(--bg-bg);
  color: var(--bg-ink);
  -webkit-font-smoothing: antialiased;
}
a {
  color: inherit;
  text-decoration: none;
}
a, button, [role="button"], input, textarea {
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
}
a:hover, button:hover, [role="button"]:hover {
  opacity: 0.9;
}
:focus-visible {
  outline: 2px solid var(--bg-accent);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
`.trim();

export default function RootHtml({ children }: PropsWithChildren) {
  const { bodyAttributes, bodyNodes, htmlAttributes, headNodes } = useServerDocumentContext();

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>Bhagavad Gita — Daily English Reader</title>
        <meta
          name="description"
          content="Free, ad-free, offline Bhagavad Gita reader in English with daily verses and reading plans."
        />
        <meta name="anushasan-ssr-date" content={getServerExportDateKey()} />
        <meta name="theme-color" content="#000000" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: BASE_CSS }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
