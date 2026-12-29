import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { answerGitAsk } from "../lib/gitask.ts";
import { buildSandeshIndex, type SandeshConcern } from "../lib/sandesh.ts";
import type { ChapterInfo, GitaVerse } from "../lib/types.ts";

const ROOT = process.cwd();
const DEVANAGARI_RE = /[\u0900-\u097F]/;

const verses = JSON.parse(fs.readFileSync(path.join(ROOT, "data/gita.json"), "utf8")) as GitaVerse[];
const chapters = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/chapters.json"), "utf8")
) as ChapterInfo[];
const wfw = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/word-for-word.json"), "utf8")
) as Record<string, string>;
const concerns = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/sandesh-concerns.json"), "utf8")
) as SandeshConcern[];

const index = buildSandeshIndex(verses, chapters, wfw, concerns);

describe("GitAsk offline zero-API retrieval engine", () => {
  it("resolves direct verse references cleanly", () => {
    const bare = answerGitAsk("2.47", index);
    assert.equal(bare.mode, "verse_ref");
    assert.equal(bare.isFallback, false);
    assert.equal(bare.results.length, 1);
    assert.equal(bare.results[0]?.verse.id, "2.47");

    const natural = answerGitAsk("What does BG 2:47 say?", index);
    assert.equal(natural.mode, "verse_ref");
    assert.equal(natural.isFallback, false);
    assert.equal(natural.results.length, 1);
    assert.equal(natural.results[0]?.verse.id, "2.47");
    assert.ok(natural.results[0]?.verse.translation_en.includes("action only"));
  });

  it("resolves chapter references with verified chapter verses", () => {
    const reply = answerGitAsk("Tell me about Chapter 4", index);
    assert.equal(reply.mode, "chapter_ref");
    assert.equal(reply.isFallback, false);
    assert.equal(reply.results.length, 3);
    for (const item of reply.results) {
      assert.equal(item.verse.chapter, 4);
    }
  });

  it("answers concern questions from the curated offline topic map", () => {
    const reply = answerGitAsk("I keep postponing a hard decision", index);
    assert.equal(reply.mode, "topic_match");
    assert.equal(reply.isFallback, false);
    assert.equal(reply.results.length, 3);
    assert.equal(reply.heading, "Indecision & Paralysis");
    assert.ok(reply.results.some((r) => ["2.41", "18.63", "18.73"].includes(r.verse.id)));
  });

  it("expands modern everyday phrasing deterministically without an API", () => {
    const burnout = answerGitAsk("I feel burned out at my job", index);
    assert.equal(burnout.isFallback, false);
    assert.equal(burnout.results.length, 3);
    assert.ok(burnout.mode === "expanded_match" || burnout.mode === "topic_match");

    const exam = answerGitAsk("I am worried about the outcome of my exam", index);
    assert.equal(exam.isFallback, false);
    assert.equal(exam.results.length, 3);
    assert.ok(
      exam.results.some((r) => r.verse.id === "2.47"),
      `Expected BG 2.47 in exam outcome results, got ${exam.results.map((r) => r.verse.id).join(", ")}`
    );
  });

  it("falls back honestly to foundational verses on open-ended greetings", () => {
    const reply = answerGitAsk("hello", index);
    assert.equal(reply.mode, "foundational_fallback");
    assert.equal(reply.isFallback, true);
    assert.deepEqual(
      reply.results.map((r) => r.verse.id),
      ["2.47", "6.5", "12.13"]
    );
  });

  it("emits zero Devanagari in headings, summaries, and why lines", () => {
    const samples = [
      "2.47",
      "What does BG 2:47 say?",
      "Tell me about Chapter 4",
      "I keep postponing a hard decision",
      "I feel burned out at my job",
      "I am worried about the outcome of my exam",
      "hello",
    ];
    for (const q of samples) {
      const reply = answerGitAsk(q, index);
      assert.equal(DEVANAGARI_RE.test(reply.heading), false, `Devanagari in heading for "${q}"`);
      assert.equal(DEVANAGARI_RE.test(reply.summaryLine), false, `Devanagari in summary for "${q}"`);
      for (const item of reply.results) {
        assert.equal(DEVANAGARI_RE.test(item.why), false, `Devanagari in why for "${q}" -> ${item.verse.id}`);
      }
    }
  });
});
