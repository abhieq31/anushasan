import { Link } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { PageShell } from "../components/PageShell";
import copy from "../data/copy.json";
import { getLocalDateParts } from "../lib/daily";
import { downloadJsonFile } from "../lib/export-file";
import { useAppState } from "../lib/state";
import { exportAppStateJson, isValidMilitaryTime } from "../lib/storage";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import type { FontScale, ThemePreference } from "../lib/types";

const THEME_OPTIONS: readonly { key: ThemePreference; label: string }[] = [
  { key: "system", label: "System" },
  { key: "light", label: "Paper (Light)" },
  { key: "dark", label: "Ink (Dark)" },
];

const FONT_OPTIONS: readonly { key: FontScale; label: string }[] = [
  { key: "sm", label: "Small" },
  { key: "md", label: "Standard" },
  { key: "lg", label: "Large" },
];

export default function SettingsScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const { state, notificationStatus, updateSettings, replaceStateFromImport, resetAllData } =
    useAppState();

  const [reveilleDraft, setReveilleDraft] = useState<string | undefined>(undefined);
  const [reportDraft, setReportDraft] = useState<string | undefined>(undefined);
  const [timeMessage, setTimeMessage] = useState<string | null>(null);

  const [importDraft, setImportDraft] = useState("");
  const [dataMessage, setDataMessage] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const effectiveReveille = reveilleDraft !== undefined ? reveilleDraft : state.settings.reveilleTime;
  const effectiveReport = reportDraft !== undefined ? reportDraft : state.settings.reportTime;

  const handleSaveTimes = (): void => {
    const rev = effectiveReveille.trim();
    const rep = effectiveReport.trim();
    if (!isValidMilitaryTime(rev) || !isValidMilitaryTime(rep)) {
      setTimeMessage("Enter 4-digit 24-hour times (0000 to 2359).");
      return;
    }
    void updateSettings({ reveilleTime: rev, reportTime: rep }).then(() => {
      setReveilleDraft(undefined);
      setReportDraft(undefined);
      setTimeMessage(`Saved · Reveille ${rev} · Report ${rep}`);
    });
  };

  const handleExport = (): void => {
    const todayKey = getLocalDateParts(new Date()).dateKey;
    const payload = exportAppStateJson(state);
    void downloadJsonFile(`anushasan-record-${todayKey}.json`, payload)
      .then(() => {
        setDataMessage(`Exported anushasan-record-${todayKey}.json`);
      })
      .catch((err: unknown) => {
        setDataMessage(err instanceof Error ? err.message : "Export failed.");
      });
  };

  const handleImport = (): void => {
    try {
      replaceStateFromImport(importDraft);
      setImportDraft("");
      setDataMessage("Backup imported.");
    } catch (err: unknown) {
      setDataMessage(err instanceof Error ? err.message : "Import failed.");
    }
  };

  const handleConfirmClear = (): void => {
    void resetAllData().then(() => {
      setConfirmClear(false);
      setDataMessage("All local data cleared.");
    });
  };

  return (
    <PageShell>
      <View
        style={[styles.topBand, { borderBottomColor: palette.rule }]}
        {...(isWeb ? ({ role: "navigation", "aria-label": "Breadcrumb" } as Record<string, string>) : {})}
      >
        <Link href="/" style={[styles.navLink, { color: palette.accent }]} accessibilityRole="link">
          {`← ${copy.headings.orderOfTheDay}`}
        </Link>
        <Link
          href="/record"
          style={[styles.navLink, { color: palette.accent }]}
          accessibilityRole="link"
        >
          {copy.headings.record}
        </Link>
      </View>

      <Text
        accessibilityRole="header"
        style={[styles.title, { color: palette.ink }]}
        {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
      >
        {copy.headings.settings}
      </Text>

      {/* Schedule & Notifications */}
      <View style={[styles.section, { borderTopColor: palette.rule }]}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionLabel, { color: palette.muted }]}
          {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
        >
          SCHEDULE & REMINDERS
        </Text>

        <View style={styles.fieldRow}>
          <View style={styles.fieldHalf}>
            <Text style={[styles.fieldLabel, { color: palette.muted }]}>
              Reveille time (24h HHMM)
            </Text>
            <TextInput
              accessibilityLabel="Reveille time (24h HHMM)"
              value={effectiveReveille}
              onChangeText={setReveilleDraft}
              maxLength={4}
              style={[
                styles.inputMono,
                { borderColor: palette.rule, backgroundColor: palette.surface, color: palette.ink },
              ]}
            />
          </View>
          <View style={styles.fieldHalf}>
            <Text style={[styles.fieldLabel, { color: palette.muted }]}>
              Report time (24h HHMM)
            </Text>
            <TextInput
              accessibilityLabel="Report time (24h HHMM)"
              value={effectiveReport}
              onChangeText={setReportDraft}
              maxLength={4}
              style={[
                styles.inputMono,
                { borderColor: palette.rule, backgroundColor: palette.surface, color: palette.ink },
              ]}
            />
          </View>
        </View>

        <View style={styles.buttonRow}>
          <Pressable
            accessibilityRole="button"
            onPress={handleSaveTimes}
            style={[styles.button, { borderColor: palette.accent }]}
          >
            <Text style={[styles.buttonText, { color: palette.accent }]}>Save times</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            {...(isWeb
              ? ({ "aria-pressed": state.settings.notificationsEnabled } as Record<string, boolean>)
              : {})}
            onPress={() => {
              void updateSettings({
                notificationsEnabled: !state.settings.notificationsEnabled,
              });
            }}
            style={[
              styles.button,
              {
                borderColor: palette.accent,
                backgroundColor: state.settings.notificationsEnabled
                  ? palette.accent
                  : "transparent",
              },
            ]}
          >
            <Text
              style={[
                styles.buttonText,
                {
                  color: state.settings.notificationsEnabled ? palette.onAccent : palette.accent,
                },
              ]}
            >
              {state.settings.notificationsEnabled
                ? "Reminders enabled"
                : "Enable daily reminders"}
            </Text>
          </Pressable>
        </View>

        {timeMessage ? (
          <Text style={[styles.metaMono, { color: palette.muted }]}>{timeMessage}</Text>
        ) : null}

        {notificationStatus === "denied" ? (
          <Text style={[styles.metaMono, { color: palette.muted }]}>
            Notifications are turned off in system settings.
          </Text>
        ) : notificationStatus === "unsupported" ? (
          <Text style={[styles.metaMono, { color: palette.muted }]}>
            Scheduled background notifications are available on Android and iOS.
          </Text>
        ) : null}
      </View>

      {/* Display & Reading */}
      <View style={[styles.section, { borderTopColor: palette.rule }]}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionLabel, { color: palette.muted }]}
          {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
        >
          DISPLAY & READING
        </Text>

        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: palette.muted }]}>Theme</Text>
          <View style={styles.buttonRow}>
            {THEME_OPTIONS.map((opt) => {
              const selected = state.settings.themePreference === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  accessibilityRole="button"
                  {...(isWeb ? ({ "aria-pressed": selected } as Record<string, boolean>) : {})}
                  onPress={() => {
                    void updateSettings({ themePreference: opt.key });
                  }}
                  style={[
                    styles.button,
                    {
                      borderColor: selected ? palette.accent : palette.rule,
                      backgroundColor: selected ? palette.accent : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.buttonText,
                      { color: selected ? palette.onAccent : palette.ink },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: palette.muted }]}>Font size</Text>
          <View style={styles.buttonRow}>
            {FONT_OPTIONS.map((opt) => {
              const selected = state.settings.fontScale === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  accessibilityRole="button"
                  {...(isWeb ? ({ "aria-pressed": selected } as Record<string, boolean>) : {})}
                  onPress={() => {
                    void updateSettings({ fontScale: opt.key });
                  }}
                  style={[
                    styles.button,
                    {
                      borderColor: selected ? palette.accent : palette.rule,
                      backgroundColor: selected ? palette.accent : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.buttonText,
                      { color: selected ? palette.onAccent : palette.ink },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.buttonRow}>
          <Pressable
            accessibilityRole="button"
            {...(isWeb
              ? ({ "aria-pressed": state.settings.showSanskrit } as Record<string, boolean>)
              : {})}
            onPress={() => {
              void updateSettings({ showSanskrit: !state.settings.showSanskrit });
            }}
            style={[
              styles.button,
              {
                borderColor: state.settings.showSanskrit ? palette.accent : palette.rule,
                backgroundColor: state.settings.showSanskrit ? palette.accent : "transparent",
              },
            ]}
          >
            <Text
              style={[
                styles.buttonText,
                { color: state.settings.showSanskrit ? palette.onAccent : palette.ink },
              ]}
            >
              Show Sanskrit
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            {...(isWeb
              ? ({ "aria-pressed": state.settings.showTransliteration } as Record<string, boolean>)
              : {})}
            onPress={() => {
              void updateSettings({ showTransliteration: !state.settings.showTransliteration });
            }}
            style={[
              styles.button,
              {
                borderColor: state.settings.showTransliteration ? palette.accent : palette.rule,
                backgroundColor: state.settings.showTransliteration
                  ? palette.accent
                  : "transparent",
              },
            ]}
          >
            <Text
              style={[
                styles.buttonText,
                { color: state.settings.showTransliteration ? palette.onAccent : palette.ink },
              ]}
            >
              Show IAST
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Data Safety: Export / Import / Clear */}
      <View style={[styles.section, { borderTopColor: palette.rule }]}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionLabel, { color: palette.muted }]}
          {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
        >
          DATA & BACKUP
        </Text>

        <View style={styles.buttonRow}>
          <Pressable
            accessibilityRole="button"
            onPress={handleExport}
            style={[styles.button, { borderColor: palette.accent }]}
          >
            <Text style={[styles.buttonText, { color: palette.accent }]}>Export Record (JSON)</Text>
          </Pressable>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: palette.muted }]}>JSON backup payload</Text>
          <TextInput
            accessibilityLabel="JSON backup payload"
            value={importDraft}
            onChangeText={setImportDraft}
            multiline
            numberOfLines={4}
            placeholder="Paste exported JSON backup"
            placeholderTextColor={palette.muted}
            style={[
              styles.textArea,
              { borderColor: palette.rule, backgroundColor: palette.surface, color: palette.ink },
            ]}
          />
          <Pressable
            accessibilityRole="button"
            onPress={handleImport}
            style={[styles.button, { borderColor: palette.accent }]}
          >
            <Text style={[styles.buttonText, { color: palette.accent }]}>Import JSON</Text>
          </Pressable>
        </View>

        <View style={styles.fieldGroup}>
          {!confirmClear ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setConfirmClear(true)}
              style={[styles.button, { borderColor: palette.rule }]}
            >
              <Text style={[styles.buttonText, { color: palette.ink }]}>Clear data</Text>
            </Pressable>
          ) : (
            <View style={styles.buttonRow}>
              <Pressable
                accessibilityRole="button"
                onPress={handleConfirmClear}
                style={[
                  styles.button,
                  { borderColor: palette.ink, backgroundColor: palette.ink },
                ]}
              >
                <Text style={[styles.buttonText, { color: palette.bg }]}>
                  Confirm clear all data
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirmClear(false)}
                style={[styles.button, { borderColor: palette.rule }]}
              >
                <Text style={[styles.buttonText, { color: palette.muted }]}>Cancel</Text>
              </Pressable>
            </View>
          )}
        </View>

        {dataMessage ? (
          <Text style={[styles.metaMono, { color: palette.muted }]}>{dataMessage}</Text>
        ) : null}
      </View>

      {/* Credits */}
      <View style={[styles.section, { borderTopColor: palette.rule }]}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionLabel, { color: palette.muted }]}
          {...(isWeb ? ({ "aria-level": 2 } as Record<string, number>) : {})}
        >
          {copy.headings.credits.toUpperCase()}
        </Text>
        <Text style={[styles.body, { color: palette.muted }]}>
          Sanskrit text: Sanskrit Wikisource (CC BY-SA 4.0). English translation: Annie Wood Besant,
          4th ed. (1922, public domain; Wikisource transcription CC BY-SA 4.0). Provenance checksums
          and errata (ERRATA-001) are documented in CREDITS.md and data/ERRATA.md.
        </Text>
        <Text style={[styles.body, { color: palette.muted }]}>
          Fonts: Noto Serif Devanagari, Newsreader, and IBM Plex Mono (SIL OFL 1.1). Data stays on
          this device with no accounts, analytics, or ads.
        </Text>
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  topBand: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    paddingBottom: 8,
    minHeight: 44,
    gap: 12,
  },
  navLink: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    minHeight: 44,
    paddingVertical: 12,
  },
  title: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 30,
    lineHeight: 38,
    marginTop: 24,
    marginBottom: 8,
  },
  section: {
    borderTopWidth: 1,
    paddingVertical: 24,
    gap: 14,
  },
  sectionLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 1.2,
  },
  fieldRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  fieldHalf: {
    flex: 1,
    minWidth: 150,
    gap: 6,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  inputMono: {
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 14,
  },
  textArea: {
    borderWidth: 1,
    minHeight: 96,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    textAlignVertical: "top",
  },
  buttonRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    alignItems: "center",
  },
  button: {
    alignSelf: "flex-start",
    borderWidth: 1,
    paddingHorizontal: 16,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  metaMono: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
  body: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 15,
    lineHeight: 24,
  },
});
