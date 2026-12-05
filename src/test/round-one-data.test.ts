import { describe, expect, it } from "vitest";
import exportData from "@/data/round1-figure-data.json";
import { fullCoverageResults, roundOneData, roundOneSchema } from "@/lib/round-one-data";

describe("supplied Round 1 data", () => {
  it("validates the real export without replacing pending human agreement", () => {
    const data = roundOneSchema.parse(exportData);
    expect(roundOneData).not.toBeNull();
    expect(data.agreement.human.n).toBeNull();
    expect(data.agreement.haiku_vs_opus.verdict_after_guard.agreement).toBe(0.94);
  });

  it("excludes partial models from the complete-cohort denominator", () => {
    const data = roundOneSchema.parse(exportData);
    const rows = fullCoverageResults(data);
    expect(rows).toHaveLength(21);
    expect(rows.some((row) => ["soniox-stt-async", "wispr-flow"].includes(row.model))).toBe(false);
    expect(rows.reduce((sum, row) => sum + row.n, 0)).toBe(data.overview.pooled_full.n);
    const invalid = structuredClone(exportData);
    invalid.full_coverage_models.push("wispr-flow");
    expect(roundOneSchema.safeParse(invalid).success).toBe(false);
  });

  it("rejects inconsistent rates, confidence bounds, and isolated-miss denominators", () => {
    const invalidBounds = structuredClone(exportData);
    invalidBounds.leaderboard[0]!.adjudicated_ci95 = [0.9, 0.8];
    expect(roundOneSchema.safeParse(invalidBounds).success).toBe(false);
    const invalidCount = structuredClone(exportData);
    invalidCount.only_key_wrong.latin_failures = 26250;
    expect(roundOneSchema.safeParse(invalidCount).success).toBe(false);
    const invalidDifference = structuredClone(exportData);
    invalidDifference.hint_effect[0]!.diff = 0.3;
    expect(roundOneSchema.safeParse(invalidDifference).success).toBe(false);
  });

  it("preserves all raw mes transcripts and the pending Soniox verdict", () => {
    const data = roundOneSchema.parse(exportData);
    expect(data.case_mes.filter((row) => row.pass_adjudicated)).toHaveLength(2);
    expect(data.case_mes.filter((row) => row.fail_label === "translated")).toHaveLength(2);
    expect(data.case_mes.find((row) => row.model === "soniox-stt-async")?.fail_label).toBe(
      "unadjudicated",
    );
    expect(data.case_mes.find((row) => row.model === "omnilingual-ctc-300m")?.text).toBe(
      "the vendor promised the shipment by the end of the mess",
    );
  });
});
