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
  --bg-bg: #030508;
  --bg-surface: #101620;
  --bg-surface-elevated: #182130;
  --bg-featured: #0B1E2D;
  --bg-pill: #122B3E;
  --bg-ink: #F4F7FB;
  --bg-muted: #9AA8BA;
  --bg-rule: #223042;
  --bg-accent: #4CC9FF;
  --bg-gold: #F5C469;
  --bg-halo: rgba(76, 201, 255, 0.14);
  --bg-on-accent: #03131D;
}
html[data-theme="light"] {
  color-scheme: light;
  --bg-bg: #F6F4EE;
  --bg-surface: #FFFFFF;
  --bg-surface-elevated: #ECEAE2;
  --bg-featured: #EAF3F9;
  --bg-pill: #DCECF7;
  --bg-ink: #12161C;
  --bg-muted: #4F5965;
  --bg-rule: #D8D6CE;
  --bg-accent: #035C8E;
  --bg-gold: #7A5208;
  --bg-halo: rgba(3, 92, 142, 0.11);
  --bg-on-accent: #FFFFFF;
}
html[data-theme="dark"] {
  color-scheme: dark;
  --bg-bg: #030508;
  --bg-surface: #101620;
  --bg-surface-elevated: #182130;
  --bg-featured: #0B1E2D;
  --bg-pill: #122B3E;
  --bg-ink: #F4F7FB;
  --bg-muted: #9AA8BA;
  --bg-rule: #223042;
  --bg-accent: #4CC9FF;
  --bg-gold: #F5C469;
  --bg-halo: rgba(76, 201, 255, 0.14);
  --bg-on-accent: #03131D;
}
*, *::before, *::after {
  box-sizing: border-box;
}
html {
  scrollbar-width: thin;
  scrollbar-color: var(--bg-rule) transparent;
}
html, body, #root {
  margin: 0;
  padding: 0;
  min-height: 100%;
  background-color: var(--bg-bg);
  color: var(--bg-ink);
  -webkit-font-smoothing: antialiased;
}
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: var(--bg-rule);
  border-radius: 999px;
}
a {
  color: inherit;
  text-decoration: none;
}
a, button, [role="button"], input, textarea {
  transition: opacity 150ms ease, transform 150ms ease;
}
a:hover, button:hover, [role="button"]:hover {
  opacity: 0.9;
}
a:active, button:active, [role="button"]:active {
  transform: scale(0.985);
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
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover, shrink-to-fit=no"
        />
        <title>Bhagavad Gita — Daily English Reader</title>
        <meta
          name="description"
          content="Free, ad-free, offline Bhagavad Gita reader in English with daily verses, reading plans, and zero-API GitAsk Q&A."
        />
        <meta name="anushasan-ssr-date" content={getServerExportDateKey()} />
        <meta name="theme-color" content="#030508" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black" />
        <meta name="apple-mobile-web-app-title" content="Bhagavad Gita" />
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
