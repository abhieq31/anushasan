import { Link } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { CloseIcon, HeartIcon, SparkIcon } from "../components/Icons";
import { PageShell } from "../components/PageShell";
import { SacredHalo } from "../components/SacredHalo";
import { answerGitAsk, type GitAskReply } from "../lib/gitask";
import { CHAPTERS, CHAPTERS_BY_NUMBER } from "../lib/gita-catalog";
import { loadAllVerses, loadConcerns, loadWordForWordMap } from "../lib/gita-loader";
import { buildSandeshIndex, type SandeshConcern } from "../lib/sandesh";
import { loadSandeshEmbedder, type SandeshEmbedderHandle } from "../lib/sandesh-embedder";
import { useAppState } from "../lib/state";
import { FONT_FAMILIES, useTheme } from "../lib/theme";
import type { GitaVerse } from "../lib/types";

interface ConversationTurn {
  id: string;
  question: string;
  reply: GitAskReply;
  usedHybrid: boolean;
}

const STARTER_QUESTIONS: readonly string[] = [
  "I am worried about the outcome of my work",
  "How do I calm a restless mind?",
  "I keep postponing a hard decision",
  "How do I handle anger and criticism?",
  "I feel burned out and tired",
  "What does BG 2.47 say?",
];

export default function GitAskScreen() {
  const palette = useTheme();
  const isWeb = Platform.OS === "web";
  const { state, toggleBookmark } = useAppState();

  const [inputText, setInputText] = useState("");
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const pendingQuestionRef = useRef<string | null>(null);
  const [verses, setVerses] = useState<readonly GitaVerse[] | null>(null);
  const [wfwMap, setWfwMap] = useState<Record<string, string>>({});
  const [concerns, setConcerns] = useState<readonly SandeshConcern[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [embedder, setEmbedder] = useState<SandeshEmbedderHandle | null>(null);
  const embedderRef = useRef<SandeshEmbedderHandle | null>(null);
  const [modelStatus, setModelStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [modelMessage, setModelMessage] = useState<string | null>(null);

  const appendTurn = useCallback(
    (
      question: string,
      currentIndex: ReturnType<typeof buildSandeshIndex>,
      activeEmbedder: SandeshEmbedderHandle | null
    ): void => {
      const baseReply = answerGitAsk(question, currentIndex, null);
      const turnId = `ask-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setTurns((prev) => [
        {
          id: turnId,
          question,
          reply: baseReply,
          usedHybrid: false,
        },
        ...prev,
      ]);

      if (activeEmbedder?.available && activeEmbedder.embeddingsI8) {
        void activeEmbedder
          .embed(question)
          .then((queryVec) => {
            if (!activeEmbedder.embeddingsI8) return;
            const hybridReply = answerGitAsk(question, currentIndex, {
              queryVec,
              embeddingsI8: activeEmbedder.embeddingsI8,
              dim: activeEmbedder.dim,
            });
            setTurns((prev) =>
              prev.map((t) =>
                t.id === turnId ? { ...t, reply: hybridReply, usedHybrid: true } : t
              )
            );
          })
          .catch(() => {
            // Keep instant offline BM25 reply if local vector inference fails.
          });
      }
    },
    []
  );

  useEffect(() => {
    let active = true;
    Promise.all([loadAllVerses(), loadWordForWordMap(), loadConcerns()])
      .then(([all, wfw, loadedConcerns]) => {
        if (!active) return;
        setVerses(all);
        setWfwMap(wfw);
        setConcerns(loadedConcerns);
        const queued = pendingQuestionRef.current;
        if (queued) {
          pendingQuestionRef.current = null;
          setPendingQuestion(null);
          const readyIndex = buildSandeshIndex(all, CHAPTERS, wfw, loadedConcerns);
          appendTurn(queued, readyIndex, embedderRef.current);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Could not load offline Gita index.");
      });
    return () => {
      active = false;
    };
  }, [appendTurn]);

  const index = useMemo(() => {
    if (!verses) return null;
    return buildSandeshIndex(verses, CHAPTERS, wfwMap, concerns);
  }, [verses, wfwMap, concerns]);

  const handleAsk = useCallback(
    (overrideText?: string): void => {
      const q = (overrideText ?? inputText).trim();
      if (!q) return;
      setInputText("");
      if (!index) {
        pendingQuestionRef.current = q;
        setPendingQuestion(q);
        return;
      }
      appendTurn(q, index, embedder);
    },
    [inputText, index, appendTurn, embedder]
  );

  const handleEnableSemantic = (): void => {
    if (modelStatus === "loading" || modelStatus === "ready") return;
    setModelStatus("loading");
    setModelMessage("Loading local semantic model (~17 MB, stays on this device)…");
    void loadSandeshEmbedder()
      .then((handle) => {
        if (!handle.available || !handle.embeddingsI8) {
          setModelStatus("error");
          setModelMessage("Semantic boost is web-only; using offline Gita keyword + topic index.");
          return;
        }
        embedderRef.current = handle;
        setEmbedder(handle);
        setModelStatus("ready");
        setModelMessage("On-device semantic boost active (100% local, zero API calls).");

        // Re-rank the latest turn automatically when semantic boost finishes loading
        const latest = turns[0];
        if (latest && index && handle.embeddingsI8) {
          const embeddingsI8 = handle.embeddingsI8;
          void handle
            .embed(latest.question)
            .then((queryVec) => {
              const hybridReply = answerGitAsk(latest.question, index, {
                queryVec,
                embeddingsI8,
                dim: handle.dim,
              });
              setTurns((prev) =>
                prev.map((t) =>
                  t.id === latest.id ? { ...t, reply: hybridReply, usedHybrid: true } : t
                )
              );
            })
            .catch(() => {
              // Keep instant offline answer on error.
            });
        }
      })
      .catch((err: unknown) => {
        setModelStatus("error");
        setModelMessage(
          err instanceof Error
            ? err.message
            : "Could not load local semantic model; instant offline search stays active."
        );
      });
  };

  return (
    <PageShell activeTab="gitask">
      {/* Editorial Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerTitleCol}>
          <Text style={[styles.eyebrow, { color: palette.gold }]}>
            OFFLINE · ZERO API · 700 VERSES
          </Text>
          <Text
            accessibilityRole="header"
            style={[styles.heading, { color: palette.ink }]}
            {...(isWeb ? ({ "aria-level": 1 } as Record<string, number>) : {})}
          >
            GitAsk
          </Text>
        </View>
        {turns.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear conversation"
            onPress={() => {
              pendingQuestionRef.current = null;
              setTurns([]);
              setPendingQuestion(null);
            }}
            style={[
              styles.clearChatBtn,
              { borderColor: palette.rule, backgroundColor: palette.surface },
            ]}
          >
            <Text style={[styles.clearChatText, { color: palette.muted }]}>Clear</Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={[styles.subtitle, { color: palette.muted }]}>
        Ask any question or verse reference (like 2.47) for instant answers drawn verbatim from the
        verified English Bhagavad Gita. No API keys, no internet, no AI-generated text.
      </Text>

      {/* Sanctuary Composer Card */}
      <View
        style={[
          styles.composerCard,
          { backgroundColor: palette.surface, borderColor: palette.rule },
        ]}
      >
        <View style={styles.inputRow}>
          <TextInput
            accessibilityLabel="Ask the Bhagavad Gita"
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={() => handleAsk()}
            returnKeyType="send"
            placeholder="Ask a life question, topic, or verse (e.g. 2.47)…"
            placeholderTextColor={palette.muted}
            style={[styles.input, { color: palette.ink }]}
          />
          {inputText.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear question"
              onPress={() => setInputText("")}
              style={styles.iconClearBtn}
            >
              <CloseIcon color={palette.muted} size={18} />
            </Pressable>
          ) : null}
        </View>
        <View style={styles.composerFooter}>
          <Text style={[styles.statusMeta, { color: palette.muted }]}>
            {loadError
              ? "Offline index error"
              : index === null
                ? "Preparing 700-verse index…"
                : embedder?.available
                  ? "Hybrid on-device search ready"
                  : `${concerns.length} topics · 700 verses indexed locally`}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ask GitAsk"
            onPress={() => handleAsk()}
            style={[
              styles.askBtn,
              {
                borderWidth: 1,
                borderColor: inputText.trim().length > 0 ? palette.accent : palette.rule,
                backgroundColor:
                  inputText.trim().length > 0 ? palette.accent : palette.surfaceElevated,
              },
            ]}
          >
            <Text
              style={[
                styles.askBtnText,
                { color: inputText.trim().length > 0 ? palette.onAccent : palette.ink },
              ]}
            >
              Ask
            </Text>
          </Pressable>
        </View>
      </View>

      {loadError ? (
        <Text style={[styles.errorText, { color: palette.gold }]}>{loadError}</Text>
      ) : null}

      {pendingQuestion ? (
        <Text style={[styles.statusMeta, { color: palette.accent, marginTop: 14 }]}>
          {`Searching local Gita index for "${pendingQuestion}"…`}
        </Text>
      ) : null}

      {/* Empty State: Starter Questions */}
      {turns.length === 0 ? (
        <View style={styles.starterSection}>
          <View style={styles.starterHeaderRow}>
            <SparkIcon color={palette.gold} size={15} />
            <Text style={[styles.starterTitle, { color: palette.gold }]}>
              Try asking
            </Text>
          </View>
          <View style={styles.starterGrid}>
            {STARTER_QUESTIONS.map((prompt) => (
              <Pressable
                key={prompt}
                accessibilityRole="button"
                onPress={() => handleAsk(prompt)}
                style={[
                  styles.starterPill,
                  { backgroundColor: palette.surface, borderColor: palette.rule },
                ]}
              >
                <Text style={[styles.starterPillText, { color: palette.ink }]}>{prompt}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        /* Conversation Turns (Newest First) */
        <View style={styles.threadWrap}>
          {turns.map((turn) => (
            <View key={turn.id} style={styles.turnBlock}>
              {/* User Question Pill */}
              <View
                style={[
                  styles.questionBubble,
                  { backgroundColor: palette.pillBg, borderColor: palette.rule },
                ]}
              >
                <Text style={[styles.questionEyebrow, { color: palette.accent }]}>
                  You asked
                </Text>
                <Text selectable style={[styles.questionText, { color: palette.ink }]}>
                  {turn.question}
                </Text>
              </View>

              {/* Grounded Sanctuary Reply Card */}
              <View
                style={[
                  styles.replyCard,
                  { backgroundColor: palette.featuredBg, borderColor: palette.rule },
                ]}
              >
                <SacredHalo size={184} style={styles.replyHalo} />
                <View style={styles.replyEyebrowRow}>
                  <SparkIcon color={palette.gold} size={14} />
                  <Text style={[styles.replyEyebrow, { color: palette.gold }]}>
                    {turn.usedHybrid
                      ? "GITASK · ON-DEVICE HYBRID"
                      : "GITASK · VERIFIED GITA REPLY"}
                  </Text>
                </View>

                <Text style={[styles.replyHeading, { color: palette.ink }]}>
                  {turn.reply.heading}
                </Text>
                <Text style={[styles.replySummary, { color: palette.muted }]}>
                  {turn.reply.summaryLine}
                </Text>

                <View style={styles.verseList}>
                  {turn.reply.results.map((item, idx) => {
                    const chTitle =
                      CHAPTERS_BY_NUMBER.get(item.verse.chapter)?.titleEn ??
                      `Chapter ${item.verse.chapter}`;
                    const isSaved = state.bookmarks.includes(item.verse.id);
                    return (
                      <View
                        key={`${turn.id}-${item.verse.id}`}
                        style={[
                          styles.verseCard,
                          { backgroundColor: palette.surface, borderColor: palette.rule },
                        ]}
                      >
                        <View style={styles.verseHeader}>
                          <View style={styles.verseRefCol}>
                            <Text style={[styles.verseRef, { color: palette.accent }]}>
                              {`0${idx + 1} · BG ${item.verse.id}`}
                            </Text>
                            <Text style={[styles.verseChapter, { color: palette.muted }]}>
                              {chTitle}
                            </Text>
                          </View>

                          <View style={styles.verseActions}>
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={
                                isSaved
                                  ? `Remove BG ${item.verse.id} from saved`
                                  : `Save BG ${item.verse.id}`
                              }
                              accessibilityState={isWeb ? undefined : { checked: isSaved }}
                              {...(isWeb
                                ? ({ "aria-pressed": isSaved } as Record<string, boolean>)
                                : {})}
                              onPress={() => toggleBookmark(item.verse.id)}
                              style={styles.heartBtn}
                            >
                              <HeartIcon
                                color={isSaved ? palette.gold : palette.accent}
                                filled={isSaved}
                                size={18}
                              />
                            </Pressable>
                            <Link
                              href={`/verse/${item.verse.id}`}
                              accessibilityRole="link"
                              accessibilityLabel={`Read BG ${item.verse.id}`}
                              style={[styles.readLink, { color: palette.accent }]}
                            >
                              <Text style={[styles.readLinkText, { color: palette.accent }]}>
                                Read →
                              </Text>
                            </Link>
                          </View>
                        </View>

                        <Text style={[styles.whyText, { color: palette.gold }]}>{item.why}</Text>
                        <Text selectable style={[styles.verseEn, { color: palette.ink }]}>
                          {item.verse.translation_en}
                        </Text>
                        <Text style={[styles.speakerMeta, { color: palette.muted }]}>
                          {`${item.verse.speaker} said · Annie Besant (1922, public domain)`}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Optional Web-Only Local Semantic Boost */}
      {isWeb ? (
        <View style={[styles.semanticCard, { borderTopColor: palette.rule }]}>
          <Pressable
            accessibilityRole="button"
            disabled={modelStatus === "loading" || modelStatus === "ready"}
            onPress={handleEnableSemantic}
            style={[
              styles.semanticBtn,
              {
                borderColor: modelStatus === "ready" ? palette.gold : palette.rule,
                backgroundColor: palette.surface,
                opacity: modelStatus === "loading" ? 0.65 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.semanticBtnText,
                { color: modelStatus === "ready" ? palette.gold : palette.accent },
              ]}
            >
              {modelStatus === "ready"
                ? "On-device semantic boost active"
                : modelStatus === "loading"
                  ? "Loading local model…"
                  : "Enable on-device semantic boost (~17 MB local model)"}
            </Text>
          </Pressable>
          {modelMessage ? (
            <Text style={[styles.statusMeta, { color: palette.muted }]}>{modelMessage}</Text>
          ) : null}
        </View>
      ) : null}
    </PageShell>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 4,
    marginBottom: 8,
  },
  headerTitleCol: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 0.9,
  },
  heading: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 34,
    lineHeight: 40,
  },
  clearChatBtn: {
    borderWidth: 1,
    borderRadius: 999,
    minHeight: 44,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  clearChatText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    fontWeight: "600",
  },
  subtitle: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  composerCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 12,
    gap: 10,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 48,
  },
  input: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 8,
    paddingVertical: 10,
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 16,
  },
  iconClearBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  composerFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingLeft: 8,
  },
  statusMeta: {
    flex: 1,
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    lineHeight: 16,
  },
  askBtn: {
    borderRadius: 999,
    minHeight: 44,
    minWidth: 82,
    paddingHorizontal: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  askBtnText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 14,
    fontWeight: "700",
  },
  errorText: {
    marginTop: 12,
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
  },
  starterSection: {
    marginTop: 22,
    gap: 12,
  },
  starterHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  starterTitle: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 14,
    fontWeight: "600",
  },
  starterGrid: {
    gap: 8,
  },
  starterPill: {
    borderWidth: 1,
    borderRadius: 16,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: "center",
  },
  starterPillText: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 16,
    lineHeight: 22,
  },
  threadWrap: {
    marginTop: 20,
    gap: 22,
  },
  turnBlock: {
    gap: 12,
  },
  questionBubble: {
    alignSelf: "flex-end",
    maxWidth: "90%",
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 4,
  },
  questionEyebrow: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 10,
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  questionText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 15,
    lineHeight: 21,
  },
  replyCard: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 18,
    gap: 10,
    overflow: "hidden",
    position: "relative",
  },
  replyHalo: {
    position: "absolute",
    right: -48,
    top: -48,
  },
  replyEyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  replyEyebrow: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  replyHeading: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 23,
    lineHeight: 29,
  },
  replySummary: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 4,
  },
  verseList: {
    gap: 12,
  },
  verseCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  verseHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  verseRefCol: {
    flex: 1,
    gap: 2,
  },
  verseRef: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 13,
    fontWeight: "600",
  },
  verseChapter: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 12,
  },
  verseActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  heartBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  readLink: {
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  readLinkText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    fontWeight: "600",
  },
  whyText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "500",
  },
  verseEn: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 17,
    lineHeight: 27,
  },
  speakerMeta: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 11,
  },
  semanticCard: {
    marginTop: 28,
    paddingTop: 18,
    borderTopWidth: 1,
    gap: 8,
  },
  semanticBtn: {
    borderWidth: 1,
    borderRadius: 999,
    minHeight: 44,
    paddingHorizontal: 16,
    alignSelf: "flex-start",
    justifyContent: "center",
    alignItems: "center",
  },
  semanticBtnText: {
    fontFamily: FONT_FAMILIES.ui,
    fontSize: 13,
    fontWeight: "500",
  },
});
