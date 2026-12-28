/**
 * Web-only shim for react-native-web's createOrderedCSSStyleSheet.
 * Skips Firefox (-moz-) and legacy IE/Edge (-ms-) vendor-prefixed CSSOM
 * insertRule calls on engines that do not support them so Chromium does not
 * throw a cold-start SyntaxError DOMException while hydrating SSR styles.
 *
 * Preserves SSR getTextContent() output and exact group-ordered insertion.
 */

interface MinimalCSSRule {
  cssText: string;
  selectorText?: string;
}

interface MinimalCSSStyleSheet {
  cssRules: ArrayLike<MinimalCSSRule>;
  insertRule(rule: string, index?: number): number;
}

export interface OrderedCSSStyleSheet {
  getTextContent(): string;
  insert(cssText: string, groupValue: number | string): void;
}

interface GroupRecord {
  start: number | null;
  rules: string[];
}

const SUPPORTS_MOZ =
  typeof document !== "undefined" && "MozAppearance" in document.documentElement.style;
const SUPPORTS_MS =
  typeof document !== "undefined" && "msTransform" in document.documentElement.style;

const GROUP_PATTERN = /["']/g;
const SELECTOR_PATTERN = /\s*([,])\s*/g;

function encodeGroupRule(group: number): string {
  return `[stylesheet-group="${group}"]{}`;
}

function decodeGroupRule(cssRule: MinimalCSSRule): number {
  const parts = (cssRule.selectorText ?? "").split(GROUP_PATTERN);
  return Number(parts[1] ?? NaN);
}

function getOrderedGroups(groups: Record<number, GroupRecord>): number[] {
  return Object.keys(groups)
    .map(Number)
    .sort((a, b) => (a > b ? 1 : -1));
}

function getSelectorText(cssText: string): string | null {
  const first = cssText.split("{")[0];
  const selector = (first ?? "").trim();
  return selector !== "" ? selector.replace(SELECTOR_PATTERN, "$1") : null;
}

function insertRuleAt(root: MinimalCSSStyleSheet, cssText: string, position: number): boolean {
  if (!SUPPORTS_MOZ && cssText.includes(":-moz-")) {
    return false;
  }
  if (!SUPPORTS_MS && cssText.includes(":-ms-")) {
    return false;
  }
  try {
    root.insertRule(cssText, position);
    return true;
  } catch {
    return false;
  }
}

export default function createOrderedCSSStyleSheet(
  sheet: MinimalCSSStyleSheet | null
): OrderedCSSStyleSheet {
  const groups: Record<number, GroupRecord> = {};
  const selectors: Record<string, boolean> = {};

  if (sheet !== null) {
    let activeGroup: number | undefined;
    const len = sheet.cssRules.length;
    for (let i = 0; i < len; i += 1) {
      const cssRule = sheet.cssRules[i];
      if (!cssRule) continue;
      const cssText = cssRule.cssText;
      if (cssText.indexOf("stylesheet-group") > -1) {
        const decoded = decodeGroupRule(cssRule);
        if (!Number.isNaN(decoded)) {
          activeGroup = decoded;
          groups[decoded] = {
            start: i,
            rules: [cssText],
          };
        }
      } else {
        const selectorText = getSelectorText(cssText);
        if (selectorText !== null) {
          selectors[selectorText] = true;
          if (activeGroup !== undefined) {
            const groupEntry = groups[activeGroup];
            if (groupEntry) {
              groupEntry.rules.push(cssText);
            }
          }
        }
      }
    }
  }

  function sheetInsert(target: MinimalCSSStyleSheet, group: number, text: string): boolean {
    const orderedGroups = getOrderedGroups(groups);
    const groupIndex = orderedGroups.indexOf(group);
    const nextGroupIndex = groupIndex + 1;
    const nextGroup = orderedGroups[nextGroupIndex];
    const nextRecord = nextGroup !== undefined ? groups[nextGroup] : undefined;
    const position =
      nextRecord !== undefined && nextRecord.start !== null
        ? nextRecord.start
        : target.cssRules.length;

    const isInserted = insertRuleAt(target, text, position);
    if (isInserted) {
      const currentRecord = groups[group];
      if (currentRecord && currentRecord.start === null) {
        currentRecord.start = position;
      }
      for (let i = nextGroupIndex; i < orderedGroups.length; i += 1) {
        const groupNumber = orderedGroups[i];
        if (groupNumber === undefined) continue;
        const record = groups[groupNumber];
        if (record) {
          const previousStart = record.start ?? 0;
          record.start = previousStart + 1;
        }
      }
    }
    return isInserted;
  }

  return {
    getTextContent(): string {
      return getOrderedGroups(groups)
        .map((group) => {
          const record = groups[group];
          if (!record) return "";
          const rules = record.rules;
          const marker = rules.shift();
          rules.sort();
          if (marker !== undefined) {
            rules.unshift(marker);
          }
          return rules.join("\n");
        })
        .join("\n");
    },

    insert(cssText: string, groupValue: number | string): void {
      const group = Number(groupValue);

      if (groups[group] === undefined) {
        const markerRule = encodeGroupRule(group);
        groups[group] = {
          start: null,
          rules: [markerRule],
        };
        if (sheet !== null) {
          sheetInsert(sheet, group, markerRule);
        }
      }

      const selectorText = getSelectorText(cssText);
      const record = groups[group];
      if (selectorText !== null && !selectors[selectorText] && record !== undefined) {
        selectors[selectorText] = true;
        record.rules.push(cssText);
        if (sheet !== null) {
          const isInserted = sheetInsert(sheet, group, cssText);
          if (!isInserted) {
            record.rules.pop();
          }
        }
      }
    },
  };
}
