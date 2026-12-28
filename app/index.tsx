import { Link } from "expo-router";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { PageShell } from "../components/PageShell";
import { VerseDisplay } from "../components/VerseDisplay";
import copy from "../data/copy.json";
import {
  getDailyAssignmentForDateKey,
  getLocalDateParts,
  getPendingDays,
  isReportUnlocked,
} from "../lib/daily";
import { shareVerseCard } from "../lib/share-card";
import { getServerExportDateKey } from "../lib/ssr-date";
import { useAppState } from "../lib/state";
import { isValidDateKey } from "../lib/storage";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import { ATTRIBUTES, TODAY_POOL_BY_ID } from "../lib/today-catalog";

const emptySubscribe = (): (() => void) => () => {};
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

function getClientDateKey(): string {
  return getLocalDateParts(new Date()).dateKey;
}

function getHydrationDateKey(): string {
  if (typeof document !== "undefined") {
    const content = document
      .querySelector('meta[name="anushasan-ssr-date"]')
      ?.getAttribute("content");
    if (content && DATE_KEY_RE.test(content)) {
      return content;
    }
  }
  return getServerExportDateKey();
}

function useDailyDateKey(): string {
  return useSyncExternalStore(emptySubscribe, getClientDateKey, getHydrationDateKey);
}

export default function HomeScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const dateKey = useDailyDateKey();
  const {
    state,
    recoveredFromCorruption,
    dismissCorruptionNotice,
    setOrderCarriedOut,
    submitNightlyReport,
    setActiveDecision,
    completeActiveDecision,
    clearActiveDecision,
    toggleBookmark,
  } = useAppState();

  const assignment = getDailyAssignmentForDateKey(dateKey, ATTRIBUTES, TODAY_POOL_BY_ID);
  const attrNumber = String(assignment.attributeIndex + 1).padStart(2, "0");
  const dailyEntry = state.daily[dateKey];
  const carriedOut = dailyEntry?.orderCarriedOut === true;
  const isBookmarked = state.bookmarks.includes(assignment.verse.id);

  // Decision drill local draft state
  const [decisionDraft, setDecisionDraft] = useState("");
  const [deadlineDraft, setDeadlineDraft] = useState<string | undefined>(undefined);
  const [decisionError, setDecisionError] = useState<string | null>(null);
  const effectiveDeadline = deadlineDraft !== undefined ? deadlineDraft : dateKey;

  // Report unlock check (false during SSR; updates live after mount + every 30s + window focus)
  const [reportUnlocked, setReportUnlocked] = useState(false);
  useEffect(() => {
    const checkUnlock = (): void => {
      setReportUnlocked(isReportUnlocked(new Date()));
    };
    checkUnlock();
    if (typeof window === "undefined") {
      return;
    }
    const interval = window.setInterval(checkUnlock, 30_000);
    window.addEventListener("focus", checkUnlock);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", checkUnlock);
    };
  }, []);

  // Report draft state (falls back cleanly to stored dailyEntry without effect loops)
  const [reportCarriedDraft, setReportCarriedDraft] = useState<boolean | undefined>(undefined);
  const [studiedDraft, setStudiedDraft] = useState<string | undefined>(undefined);
  const [wrongDraft, setWrongDraft] = useState<string | undefined>(undefined);
  const [reportError, setReportError] = useState<string | null>(null);

  const effectiveReportCarried =
    reportCarriedDraft !== undefined ? reportCarriedDraft : (dailyEntry?.orderCarriedOut ?? null);
  const effectiveStudied = studiedDraft !== undefined ? studiedDraft : (dailyEntry?.studiedToday ?? "");
  const effectiveWrong = wrongDraft !== undefined ? wrongDraft : (dailyEntry?.wrongToday ?? "");

  const handleLogDecision = (): void => {
    const trimmed = decisionDraft.trim();
    if (!trimmed) {
      setDecisionError("Enter the decision being postponed.");
      return;
    }
    if (!isValidDateKey(effectiveDeadline.trim())) {
      setDecisionError("Deadline must be YYYY-MM-DD.");
      return;
    }
    setActiveDecision(trimmed, effectiveDeadline.trim(), dateKey);
    setDecisionDraft("");
    setDeadlineDraft(undefined);
    setDecisionError(null);
  };

  const handleSubmitReport = (): void => {
    if (effectiveReportCarried === null) {
      setReportError("Select Yes or No for Order carried out.");
      return;
    }
    submitNightlyReport({
      dateKey,
      attributeKey: assignment.attribute.key,
      verseId: assignment.verse.id,
      orderCarriedOut: effectiveReportCarried,
      studiedToday: effectiveStudied,
      wrongToday: effectiveWrong,
      submittedAt: new Date().toISOString(),
    });
    setReportCarriedDraft(undefined);
    setStudiedDraft(undefined);
    setWrongDraft(undefined);
    setReportError(null);
  };

  const pendingDays = state.activeDecision
    ? getPendingDays(state.activeDecision.createdDateKey, dateKey)
    : 0;

  return (
    <PageShell>
      {recoveredFromCorruption ? (
        <View
          style={[styles.noticeBand, { borderColor: palette.rule, backgroundColor: palette.surface }]}
        >
          <Text style={[styles.noticeText, { color: palette.ink }]}>
            Local storage was corrupted and reset to defaults.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={dismissCorruptionNotice}
            style={[styles.noticeButton, { borderColor: palette.rule }]}
          >
            <Text style={[styles.metaMono, { color: palette.accent }]}>Dismiss</Text>
          </Pressable>
        </View>
      ) : null}

      {/* Top Header Band */}
      <View style={[styles.topBand, { borderBottomColor: palette.rule }]}>
        <Text style={[styles.eyebrow, { color: palette.accent }]}>
          {`${copy.headings.orderOfTheDay.toUpperCase()} · ${state.settings.reveilleTime} HRS`}
        </Text>
        <Text style={[styles.dateText, { color: palette.muted }]}>{assignment.dateKey}</Text>
      </View>

      {/* Attribute Title & Daily Verse (Zero-Fetch from inline today-pool.json) */}
      <View style={styles.section}>
        <Text
          accessibilityRole="header"
          style={[styles.attributeHeading, { color: palette.ink }]}
          {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
        >
          {`${attrNumber} · ${assignment.attribute.title}`}
        </Text>

        {assignment.attribute.one_line ? (
          <Text style={[styles.oneLine, { color: palette.muted }]}>
            {assignment.attribute.one_line}
          </Text>
        ) : null}

        <View style={styles.verseWrap}>
          <VerseDisplay
            verse={assignment.verse}
            showSanskrit={state.settings.showSanskrit}
            showTransliteration={state.settings.showTransliteration}
            fontScale={state.settings.fontScale}
          />
        </View>

        <View style={[styles.refRow, { borderTopColor: palette.rule }]}>
          <Text style={[styles.refText, { color: palette.muted }]}>
            {`BG ${assignment.verse.id}`}
          </Text>
          <View style={styles.refActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={isWeb ? undefined : { checked: isBookmarked }}
              {...(isWeb ? ({ "aria-pressed": isBookmarked } as Record<string, boolean>) : {})}
              onPress={() => toggleBookmark(assignment.verse.id)}
              style={[
                styles.saveButton,
                {
                  borderColor: isBookmarked ? palette.accent : palette.rule,
                  backgroundColor: isBookmarked ? palette.accent : "transparent",
                },
              ]}
            >
              <Text
                style={[
                  styles.saveButtonText,
                  { color: isBookmarked ? palette.onAccent : palette.ink },
                ]}
              >
                {isBookmarked ? "Saved" : "Save"}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void shareVerseCard({
                  verse: assignment.verse,
                  eyebrow: `${attrNumber} · ${assignment.attribute.title}`,
                  dark:
                    state.settings.themePreference === "dark" ||
                    (isWeb &&
                      typeof window !== "undefined" &&
                      state.settings.themePreference === "system" &&
                      window.matchMedia("(prefers-color-scheme: dark)").matches),
                }).catch(() => {});
              }}
              style={[styles.saveButton, { borderColor: palette.rule }]}
            >
              <Text style={[styles.saveButtonText, { color: palette.ink }]}>Share</Text>
            </Pressable>
            <Link
              href={`/verse/${assignment.verse.id}`}
              style={[styles.textLink, { color: palette.accent }]}
              accessibilityRole="link"
              accessibilityLabel={`Read in chapter (Bhagavad Gita ${assignment.verse.id})`}
            >
              Read in chapter →
            </Link>
          </View>
        </View>
      </View>

      {/* Order of the Day Action */}
      <View style={[styles.orderSection, { borderTopColor: palette.rule }]}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionLabel, { color: palette.muted }]}
          {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
        >
          {copy.headings.orderOfTheDay.toUpperCase()}
        </Text>

        <Text style={[styles.orderText, { color: palette.ink }]}>
          {assignment.order ?? copy.emptyStates.ordersTodo}
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityState={isWeb ? undefined : { checked: carriedOut }}
          {...(isWeb ? ({ "aria-pressed": carriedOut } as Record<string, boolean>) : {})}
          onPress={() => {
            setOrderCarriedOut(dateKey, assignment.attribute.key, assignment.verse.id, !carriedOut);
          }}
          style={[
            styles.orderButton,
            {
              borderColor: palette.accent,
              backgroundColor: carriedOut ? palette.accent : "transparent",
            },
          ]}
        >
          <Text
            style={[
              styles.orderButtonText,
              { color: carriedOut ? palette.onAccent : palette.accent },
            ]}
          >
            {carriedOut ? `${copy.headings.carriedOut} — Yes` : copy.headings.carriedOut}
          </Text>
        </Pressable>
      </View>

      {/* Decision Drill ("Be one quickly") */}
      <View style={[styles.drillSection, { borderTopColor: palette.rule }]}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionLabel, { color: palette.muted }]}
          {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
        >
          {copy.headings.decisionDrill.toUpperCase()}
        </Text>

        {state.activeDecision === null ? (
          <View style={styles.formBlock}>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: palette.muted }]}>Decision postponed</Text>
              <TextInput
                accessibilityLabel="Decision postponed"
                value={decisionDraft}
                onChangeText={setDecisionDraft}
                placeholder="One decision you are postponing"
                placeholderTextColor={palette.muted}
                style={[
                  styles.input,
                  {
                    borderColor: palette.rule,
                    backgroundColor: palette.surface,
                    color: palette.ink,
                  },
                ]}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: palette.muted }]}>
                Deadline (YYYY-MM-DD)
              </Text>
              <TextInput
                accessibilityLabel="Deadline (YYYY-MM-DD)"
                value={effectiveDeadline}
                onChangeText={setDeadlineDraft}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={palette.muted}
                style={[
                  styles.inputMono,
                  {
                    borderColor: palette.rule,
                    backgroundColor: palette.surface,
                    color: palette.ink,
                  },
                ]}
              />
            </View>

            {decisionError ? (
              <Text style={[styles.errorText, { color: palette.ink }]}>{decisionError}</Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={handleLogDecision}
              style={[styles.orderButton, { borderColor: palette.accent }]}
            >
              <Text style={[styles.orderButtonText, { color: palette.accent }]}>
                Log postponed decision
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.formBlock}>
            <Text style={[styles.orderText, { color: palette.ink }]}>
              {state.activeDecision.text}
            </Text>
            <Text style={[styles.metaMono, { color: palette.muted }]}>
              {`Deadline · ${state.activeDecision.deadlineDateKey} · ${pendingDays} ${
                pendingDays === 1 ? "day" : "days"
              } pending`}
            </Text>
            <View style={styles.buttonRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => completeActiveDecision(dateKey)}
                style={[
                  styles.orderButton,
                  { borderColor: palette.accent, backgroundColor: palette.accent },
                ]}
              >
                <Text style={[styles.orderButtonText, { color: palette.onAccent }]}>
                  {copy.headings.decidedOwnIt}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={clearActiveDecision}
                style={[styles.secondaryButton, { borderColor: palette.rule }]}
              >
                <Text style={[styles.secondaryButtonText, { color: palette.muted }]}>
                  Cancel decision
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>

      {/* Nightly Report ("Report · 2100 hrs") */}
      <View style={[styles.drillSection, { borderTopColor: palette.rule }]}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionLabel, { color: palette.muted }]}
          {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
        >
          {`${copy.headings.report.toUpperCase()} · ${state.settings.reportTime} HRS`}
        </Text>

        {!reportUnlocked ? (
          <Text style={[styles.metaMono, { color: palette.muted }]}>Unlocks at 1900 hrs.</Text>
        ) : (
          <View style={styles.formBlock}>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: palette.ink }]}>
                {copy.reportQuestions.orderCarriedOut}
              </Text>
              <View style={styles.buttonRow}>
                <Pressable
                  accessibilityRole="button"
                  {...(isWeb
                    ? ({ "aria-pressed": effectiveReportCarried === true } as Record<
                        string,
                        boolean
                      >)
                    : {})}
                  onPress={() => setReportCarriedDraft(true)}
                  style={[
                    styles.choiceButton,
                    {
                      borderColor:
                        effectiveReportCarried === true ? palette.accent : palette.rule,
                      backgroundColor:
                        effectiveReportCarried === true ? palette.accent : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.orderButtonText,
                      {
                        color:
                          effectiveReportCarried === true ? palette.onAccent : palette.ink,
                      },
                    ]}
                  >
                    Yes
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  {...(isWeb
                    ? ({ "aria-pressed": effectiveReportCarried === false } as Record<
                        string,
                        boolean
                      >)
                    : {})}
                  onPress={() => setReportCarriedDraft(false)}
                  style={[
                    styles.choiceButton,
                    {
                      borderColor:
                        effectiveReportCarried === false ? palette.accent : palette.rule,
                      backgroundColor:
                        effectiveReportCarried === false ? palette.accent : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.orderButtonText,
                      {
                        color:
                          effectiveReportCarried === false ? palette.onAccent : palette.ink,
                      },
                    ]}
                  >
                    No
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: palette.ink }]}>
                {copy.reportQuestions.studiedToday}
              </Text>
              <TextInput
                accessibilityLabel={copy.reportQuestions.studiedToday}
                value={effectiveStudied}
                onChangeText={setStudiedDraft}
                style={[
                  styles.input,
                  {
                    borderColor: palette.rule,
                    backgroundColor: palette.surface,
                    color: palette.ink,
                  },
                ]}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: palette.ink }]}>
                {copy.reportQuestions.wrongToday}
              </Text>
              <TextInput
                accessibilityLabel={copy.reportQuestions.wrongToday}
                value={effectiveWrong}
                onChangeText={setWrongDraft}
                style={[
                  styles.input,
                  {
                    borderColor: palette.rule,
                    backgroundColor: palette.surface,
                    color: palette.ink,
                  },
                ]}
              />
            </View>

            {reportError ? (
              <Text style={[styles.errorText, { color: palette.ink }]}>{reportError}</Text>
            ) : null}

            <View style={styles.buttonRow}>
              <Pressable
                accessibilityRole="button"
                onPress={handleSubmitReport}
                style={[
                  styles.orderButton,
                  { borderColor: palette.accent, backgroundColor: palette.accent },
                ]}
              >
                <Text style={[styles.orderButtonText, { color: palette.onAccent }]}>
                  File report
                </Text>
              </Pressable>
              {dailyEntry?.reportSubmittedAt ? (
                <Text style={[styles.metaMono, { color: palette.accent }]}>
                  {`Report filed · ${dateKey}`}
                </Text>
              ) : null}
            </View>
          </View>
        )}
      </View>

      {/* Quick-Jump Navigation */}
      <View
        style={[styles.navSection, { borderTopColor: palette.rule }]}
        accessibilityRole={isWeb ? undefined : "menu"}
        accessibilityLabel={isWeb ? undefined : "Quick jump"}
        {...(isWeb
          ? ({ role: "navigation", "aria-label": "Quick jump" } as Record<string, string>)
          : {})}
      >
        <Text style={[styles.sectionLabel, { color: palette.muted }]}>INDEX</Text>

        <View style={styles.navGrid}>
          <Link
            href="/chapters"
            style={[styles.navLinkLive, { borderColor: palette.accent, color: palette.accent }]}
            accessibilityRole="link"
          >
            {copy.headings.chapters}
          </Link>

          <Link
            href="/saved"
            style={[styles.navLinkLive, { borderColor: palette.accent, color: palette.accent }]}
            accessibilityRole="link"
          >
            {copy.headings.saved}
          </Link>

          <Link
            href="/search"
            style={[styles.navLinkLive, { borderColor: palette.accent, color: palette.accent }]}
            accessibilityRole="link"
          >
            {copy.headings.search}
          </Link>

          <Link
            href="/sandesh"
            style={[styles.navLinkLive, { borderColor: palette.accent, color: palette.accent }]}
            accessibilityRole="link"
          >
            Gita Sandesh
          </Link>

          <Link
            href="/record"
            style={[styles.navLinkLive, { borderColor: palette.accent, color: palette.accent }]}
            accessibilityRole="link"
          >
            {copy.headings.record}
          </Link>

          <Link
            href="/attributes"
            style={[styles.navLinkLive, { borderColor: palette.accent, color: palette.accent }]}
            accessibilityRole="link"
          >
            {copy.headings.attributes}
          </Link>

          <Link
            href="/review"
            style={[styles.navLinkLive, { borderColor: palette.accent, color: palette.accent }]}
            accessibilityRole="link"
          >
            {copy.headings.fairReview}
          </Link>

          <Link
            href="/settings"
            style={[styles.navLinkLive, { borderColor: palette.accent, color: palette.accent }]}
            accessibilityRole="link"
          >
            {copy.headings.settings}
          </Link>
        </View>
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  noticeBand: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  noticeText: {
    flex: 1,
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 14,
  },
  noticeButton: {
    borderWidth: 1,
    paddingHorizontal: 12,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  topBand: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  eyebrow: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    letterSpacing: 1.1,
  },
  dateText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  section: {
    paddingTop: 28,
    paddingBottom: 24,
  },
  attributeHeading: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 28,
    lineHeight: 36,
    marginBottom: 8,
  },
  oneLine: {
    fontFamily: FONT_FAMILIES.serifItalic,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 12,
  },
  verseWrap: {
    marginTop: 18,
    marginBottom: 24,
  },
  refRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    paddingTop: 10,
    minHeight: 44,
    gap: 8,
  },
  refText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    letterSpacing: 0.6,
  },
  refActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  saveButton: {
    borderWidth: 1,
    minHeight: 44,
    minWidth: 64,
    paddingHorizontal: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  saveButtonText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  textLink: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    minHeight: 44,
    paddingVertical: 12,
    paddingLeft: 12,
  },
  orderSection: {
    borderTopWidth: 1,
    paddingVertical: 24,
    gap: 14,
  },
  drillSection: {
    borderTopWidth: 1,
    paddingVertical: 24,
    gap: 14,
  },
  formBlock: {
    gap: 14,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  input: {
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
  },
  inputMono: {
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 14,
  },
  errorText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  buttonRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
  },
  choiceButton: {
    borderWidth: 1,
    minHeight: 44,
    minWidth: 72,
    paddingHorizontal: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 1.2,
  },
  orderText: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 18,
    lineHeight: 28,
  },
  metaMono: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  orderButton: {
    alignSelf: "flex-start",
    borderWidth: 1,
    paddingHorizontal: 20,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  orderButtonText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    letterSpacing: 0.4,
  },
  secondaryButton: {
    borderWidth: 1,
    paddingHorizontal: 16,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  secondaryButtonText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  navSection: {
    borderTopWidth: 1,
    paddingTop: 24,
    gap: 14,
  },
  navGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  navLinkLive: {
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 44,
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
  },
  navItemMuted: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: "center",
  },
  navItemMutedText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
});
