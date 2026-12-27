import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { devanagariToIast, foldIastToAscii, normalizeIastForComparison } from "../lib/iast.ts";
import type { GitaVerse, GretilVerse } from "../lib/types.ts";

const ROOT = process.cwd();

describe("deterministic Devanagari -> IAST transliterator", () => {
  it("converts core Sanskrit features (conjuncts, ṛ, visarga, anusvāra, avagraha, candrabindu, dandas)", () => {
    assert.equal(
      devanagariToIast("कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।"),
      "karmaṇyevādhikāraste mā phaleṣu kadācana |"
    );
    assert.equal(
      devanagariToIast("मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥"),
      "mā karmaphalaheturbhūrmā te saṅgo'stvakarmaṇi ||"
    );
    assert.equal(devanagariToIast("धृतराष्ट्र उवाच"), "dhṛtarāṣṭra uvāca");
    assert.equal(devanagariToIast("इमाँल्लोकान्न"), "imām\u0310llokānna");
    assert.equal(devanagariToIast("ॐ"), "oṃ");
    assert.equal(devanagariToIast("२-४७"), "2-47");
    assert.equal(foldIastToAscii("kṛṣṇa śaṅkara"), "krsna sankara");
  });

  it("audits all 700 verses against GRETIL and verifies IAST_GRETIL_AUDIT.md reports every mismatch", () => {
    const verses = JSON.parse(
      fs.readFileSync(path.join(ROOT, "data/gita.json"), "utf8")
    ) as GitaVerse[];
    const gretil = JSON.parse(
      fs.readFileSync(path.join(ROOT, "data/gretil-witness.json"), "utf8")
    ) as GretilVerse[];
    const auditMd = fs.readFileSync(path.join(ROOT, "data/IAST_GRETIL_AUDIT.md"), "utf8");

    assert.equal(verses.length, 700);
    assert.equal(gretil.length, 700);

    const gretilById = new Map<string, GretilVerse>(gretil.map((g) => [g.id, g]));
    let strictMatches = 0;
    let orthoMatches = 0;
    const missingFromAudit: string[] = [];

    for (const v of verses) {
      const g = gretilById.get(v.id);
      if (!g) {
        assert.fail(`Missing GRETIL verse ${v.id}`);
      }
      const converted = devanagariToIast(v.sanskrit);
      assert.equal(converted, v.transliteration_iast);

      const ourStrict = normalizeIastForComparison(converted, "strict");
      const gretilStrict = normalizeIastForComparison(g.iast, "strict");
      const ourOrtho = normalizeIastForComparison(converted, "orthographic");
      const gretilOrtho = normalizeIastForComparison(g.iast, "orthographic");

      if (ourStrict === gretilStrict) {
        strictMatches += 1;
        orthoMatches += 1;
      } else if (ourOrtho === gretilOrtho) {
        orthoMatches += 1;
        if (!auditMd.includes(`| ${v.id} |`)) {
          missingFromAudit.push(`strict-only:${v.id}`);
        }
      } else {
        if (!auditMd.includes(`### ${v.id} (`)) {
          missingFromAudit.push(`substantive:${v.id}`);
        }
      }
    }

    assert.deepEqual(missingFromAudit, [], `Audit report omitted mismatches: ${missingFromAudit.join(", ")}`);
    const strictPct = (strictMatches / 700) * 100;
    const orthoPct = (orthoMatches / 700) * 100;
    console.log(
      `GRETIL audit: strict=${strictMatches}/700 (${strictPct.toFixed(2)}%), orthographic=${orthoMatches}/700 (${orthoPct.toFixed(2)}%), substantive_diffs=${700 - orthoMatches}`
    );
    // Sanity floor to catch broken transliterator mapping tables immediately.
    assert.ok(orthoPct >= 80, `Expected orthographic match >= 80%, got ${orthoPct.toFixed(2)}%`);
  });
});
