import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import type { PropsWithChildren } from "react";
import { getServerExportDateKey } from "../lib/ssr-date";

const BASE_CSS = `
@font-face {
  font-family: "NotoSerifDevanagari_400Regular";
  src: url("/fonts/NotoSerifDevanagari_400Regular.ttf") format("truetype");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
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
  color-scheme: light dark;
  --anushasan-bg: #F5F2EA;
  --anushasan-surface: #EAE5D8;
  --anushasan-ink: #1B1B18;
  --anushasan-muted: #525048;
  --anushasan-rule: #D6D1C4;
  --anushasan-accent: #384B2A;
  --anushasan-on-accent: #F5F2EA;
}
@media (prefers-color-scheme: dark) {
  :root {
    --anushasan-bg: #0F100D;
    --anushasan-surface: #171915;
    --anushasan-ink: #EFECE4;
    --anushasan-muted: #A8A599;
    --anushasan-rule: #2A2D26;
    --anushasan-accent: #95AD80;
    --anushasan-on-accent: #0F100D;
  }
}
html[data-theme="light"] {
  color-scheme: light;
  --anushasan-bg: #F5F2EA;
  --anushasan-surface: #EAE5D8;
  --anushasan-ink: #1B1B18;
  --anushasan-muted: #525048;
  --anushasan-rule: #D6D1C4;
  --anushasan-accent: #384B2A;
  --anushasan-on-accent: #F5F2EA;
}
html[data-theme="dark"] {
  color-scheme: dark;
  --anushasan-bg: #0F100D;
  --anushasan-surface: #171915;
  --anushasan-ink: #EFECE4;
  --anushasan-muted: #A8A599;
  --anushasan-rule: #2A2D26;
  --anushasan-accent: #95AD80;
  --anushasan-on-accent: #0F100D;
}
*, *::before, *::after {
  box-sizing: border-box;
}
html, body, #root {
  margin: 0;
  padding: 0;
  min-height: 100%;
  background-color: var(--anushasan-bg);
  color: var(--anushasan-ink);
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
  opacity: 0.88;
}
:focus-visible {
  outline: 2px solid var(--anushasan-accent);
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
        <title>Anushasan — Gita for Discipline</title>
        <meta
          name="description"
          content="Free, offline daily Bhagavad Gita study and discipline tracker."
        />
        <meta name="anushasan-ssr-date" content={getServerExportDateKey()} />
        <meta name="theme-color" content="#384B2A" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0F100D" media="(prefers-color-scheme: dark)" />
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
