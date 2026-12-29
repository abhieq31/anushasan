import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { BackArrowIcon, ChevronIcon, ShareIcon } from "../components/Icons";
import { PageShell } from "../components/PageShell";
import { SacredHalo } from "../components/SacredHalo";
import { CHAPTERS_BY_NUMBER } from "../lib/gita-catalog";
import { getBundledVerseSync, loadAllVerses } from "../lib/gita-loader";
import { useAppState } from "../lib/state";
import { exportAppStateJson } from "../lib/storage";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import type { GitaVerse } from "../lib/types";

export default function SavedScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const { state, toggleBookmark, replaceStateFromImport } = useAppState();
  const [verseMap, setVerseMap] = useState<Map<string, GitaVerse> | null>(null);
  const [showBackup, setShowBackup] = useState(false);
  const [importText, setImportText] = useState("");
  const [backupMessage, setBackupMessage] = useState<string | null>(null);

  useEffect(() => {
    if (state.bookmarks.length === 0) return;
    let active = true;
    loadAllVerses()
      .then((all) => {
        if (!active) return;
        setVerseMap(new Map(all.map((v) => [v.id, v])));
      })
      .catch(() => {
        // Fall back to bundled today-pool entries if full dataset fails to load.
      });
    return () => {
      active = false;
    };
  }, [state.bookmarks.length]);

  const handleExport = (): void => {
    const json = exportAppStateJson(state);
    void import("../lib/export-file")
      .then(({ downloadJsonFile }) => downloadJsonFile("bhagavad-gita-backup.json", json))
      .then(() => {
        setBackupMessage("Backup file exported.");
      })
      .catch(() => {
        setBackupMessage("Could not export backup file on this device.");
      });
  };

  const handleImport = (): void => {
    if (!importText.trim()) {
      setBackupMessage("Paste a valid JSON backup first.");
      return;
    }
    try {
      replaceStateFromImport(importText);
      setImportText("");
      setBackupMessage("Backup restored successfully.");
    } catch (err: unknown) {
      setBackupMessage(err instanceof Error ? err.message : "Invalid backup JSON.");
    }
  };

  return (
    <PageShell activeTab="home">
      <View style={styles.topBar}>
        <Link
          href="/"
          accessibilityRole="link"
          accessibilityLabel="Back to Chapters"
          style={styles.iconBtn}
        >
          <View style={styles.iconCenter}>
            <BackArrowIcon color={palette.ink} />
          </View>
        </Link>
        <View style={styles.titleCol}>
          <Text style={[styles.eyebrow, { color: palette.gold }]}>BOOKMARKS</Text>
          <Text
            accessibilityRole="header"
            style={[styles.title, { color: palette.ink }]}
            {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
          >
            Saved Verses
          </Text>
        </View>
      </View>

      <Text style={[styles.meta, { color: palette.muted }]}>
        {`${state.bookmarks.length} ${state.bookmarks.length === 1 ? "verse" : "verses"} saved`}
      </Text>

      <View style={styles.list}>
        {state.bookmarks.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: palette.featuredBg, borderColor: palette.rule },
            ]}
          >
            <SacredHalo size={144} style={styles.emptyHalo} />
            <Text style={[styles.body, { color: palette.ink }]}>
              No verses saved yet. Tap the heart button in any verse to bookmark it.
            </Text>
            <View style={styles.emptyActions}>
              <Link
                href="/daily"
                accessibilityRole="link"
                style={[styles.emptyCtaPrimary, { backgroundColor: palette.accent }]}
              >
                <Text style={[styles.emptyCtaPrimaryText, { color: palette.onAccent }]}>
                  Open Today&apos;s Verse
                </Text>
              </Link>
              <Link
                href="/"
                accessibilityRole="link"
                style={[
                  styles.emptyCtaSecondary,
                  { backgroundColor: palette.surface, borderColor: palette.rule },
                ]}
              >
                <Text style={[styles.emptyCtaSecondaryText, { color: palette.ink }]}>
                  Browse Chapters
                </Text>
              </Link>
            </View>
          </View>
        ) : (
          state.bookmarks.map((id) => {
            const verse = verseMap?.get(id) ?? getBundledVerseSync(id) ?? null;
            const chTitle = verse ? CHAPTERS_BY_NUMBER.get(verse.chapter)?.titleEn : undefined;
            return (
              <View
                key={id}
                style={[
                  styles.card,
                  { backgroundColor: palette.surface, borderColor: palette.rule },
                ]}
              >
                <View style={styles.cardHeader}>
                  <Link
                    href={`/verse/${id}`}
                    accessibilityRole="link"
                    style={[styles.refLink, { color: palette.accent }]}
                  >
                    {`BG ${id} →`}
                  </Link>
                  <View style={styles.cardActions}>
                    {verse ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Share BG ${id}`}
                        onPress={() => {
                          void import("../lib/share-card")
                            .then(({ shareVerseCard }) =>
                              shareVerseCard({
                                verse,
                                eyebrow: chTitle
                                  ? `Chapter ${verse.chapter} · ${chTitle}`
                                  : `Chapter ${verse.chapter}`,
                                dark: state.settings.themePreference !== "light",
                              })
                            )
                            .catch(() => {});
                        }}
                        style={[
                          styles.shareBtn,
                          { backgroundColor: palette.pillBg },
                        ]}
                      >
                        <ShareIcon color={palette.accent} size={16} />
                      </Pressable>
                    ) : null}
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove BG ${id} from saved`}
                      onPress={() => toggleBookmark(id)}
                      style={[
                        styles.removeButton,
                        { backgroundColor: palette.surfaceElevated },
                      ]}
                    >
                      <Text style={[styles.removeText, { color: palette.muted }]}>Remove</Text>
                    </Pressable>
                  </View>
                </View>
                {verse ? (
                  <View style={styles.versePreview}>
                    <Text style={[styles.speakerText, { color: palette.muted }]}>
                      {chTitle ? `${chTitle} · ${verse.speaker} said` : `${verse.speaker} said`}
                    </Text>
                    <Text style={[styles.body, { color: palette.ink }]}>
                      {verse.translation_en}
                    </Text>
                  </View>
                ) : (
                  <Text style={[styles.meta, { color: palette.muted }]}>Loading verse…</Text>
                )}
              </View>
            );
          })
        )}
      </View>

      {/* Collapsible Offline JSON Backup / Restore Card */}
      <View
        style={[
          styles.backupCard,
          { backgroundColor: palette.surface, borderColor: palette.rule },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          {...(isWeb ? ({ "aria-expanded": showBackup } as Record<string, boolean>) : {})}
          onPress={() => setShowBackup((prev) => !prev)}
          style={styles.backupHeader}
        >
          <View style={styles.backupHeaderCol}>
            <Text style={[styles.backupTitle, { color: palette.ink }]}>
              Backup or Restore Progress
            </Text>
            <Text style={[styles.backupSub, { color: palette.muted }]}>
              Offline JSON · stays on your device
            </Text>
          </View>
          <ChevronIcon
            color={palette.accent}
            direction={showBackup ? "up" : "down"}
            size={16}
          />
        </Pressable>

        {showBackup ? (
          <View style={styles.backupBody}>
            <Pressable
              accessibilityRole="button"
              onPress={handleExport}
              style={[styles.exportBtn, { backgroundColor: palette.pillBg }]}
            >
              <Text style={[styles.exportBtnText, { color: palette.accent }]}>
                Export JSON backup
              </Text>
            </Pressable>

            <Text style={[styles.backupLabel, { color: palette.muted }]}>
              Restore from exported JSON
            </Text>
            <TextInput
              accessibilityLabel="Paste backup JSON to restore"
              value={importText}
              onChangeText={setImportText}
              placeholder='{"schemaVersion": 1, ...}'
              placeholderTextColor={palette.muted}
              multiline
              style={[
                styles.importInput,
                {
                  borderColor: palette.rule,
                  backgroundColor: palette.bg,
                  color: palette.ink,
                },
              ]}
            />
            <Pressable
              accessibilityRole="button"
              onPress={handleImport}
              style={[
                styles.importBtn,
                { backgroundColor: palette.surfaceElevated, borderColor: palette.rule },
              ]}
            >
              <Text style={[styles.importBtnText, { color: palette.ink }]}>Import backup</Text>
            </Pressable>

            {backupMessage ? (
              <Text style={[styles.backupFeedback, { color: palette.accent }]}>
                {backupMessage}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 48,
    marginBottom: 8,
  },
  titleCol: {
    gap: 2,
    flex: 1,
  },
  eyebrow: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 0.9,
  },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCenter: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 30,
    lineHeight: 34,
  },
  meta: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    marginBottom: 16,
  },
  list: {
    gap: 12,
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 22,
    gap: 16,
    overflow: "hidden",
    position: "relative",
  },
  emptyHalo: {
    position: "absolute",
    right: -36,
    top: -36,
  },
  emptyActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  emptyCtaPrimary: {
    borderRadius: 999,
    minHeight: 44,
    paddingHorizontal: 18,
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
  },
  emptyCtaPrimaryText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 14,
    fontWeight: "600",
  },
  emptyCtaSecondary: {
    borderWidth: 1,
    borderRadius: 999,
    minHeight: 44,
    paddingHorizontal: 18,
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
  },
  emptyCtaSecondaryText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 14,
    fontWeight: "500",
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  shareBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  refLink: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 14,
    fontWeight: "600",
    minHeight: 44,
    paddingVertical: 10,
  },
  removeButton: {
    borderRadius: 999,
    minHeight: 44,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  removeText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    fontWeight: "500",
  },
  versePreview: {
    gap: 6,
  },
  speakerText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 12,
    fontWeight: "500",
  },
  body: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 26,
  },
  backupCard: {
    marginTop: 24,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  backupHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 44,
  },
  backupHeaderCol: {
    flex: 1,
    gap: 2,
  },
  backupTitle: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 15,
    fontWeight: "600",
  },
  backupSub: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 12,
  },
  backupBody: {
    gap: 10,
  },
  exportBtn: {
    borderRadius: 999,
    minHeight: 44,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  exportBtnText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 14,
    fontWeight: "600",
  },
  backupLabel: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 12,
    marginTop: 4,
  },
  importInput: {
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 84,
    padding: 12,
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    textAlignVertical: "top",
  },
  importBtn: {
    borderWidth: 1,
    borderRadius: 999,
    minHeight: 44,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  importBtnText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 14,
    fontWeight: "500",
  },
  backupFeedback: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
  },
});
