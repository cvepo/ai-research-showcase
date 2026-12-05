import { describe, expect, it } from "vitest";
import figureData from "@/data/final-figure-data.json";
import leaderboard from "@/data/leaderboard-combined.json";
import { fullCoverageResults, roundOneData, roundOneSchema } from "@/lib/round-one-data";

const exportData = { figures: figureData, leaderboard };

describe("supplied final benchmark data", () => {
  it("validates the real export without replacing pending human agreement", () => {
    const data = roundOneSchema.parse(exportData);
    expect(roundOneData).not.toBeNull();
    expect(data.figures.agreement.human_sample).toBeNull();
    expect(data.figures.agreement.verdict_agreement).toBe(0.94);
  });

  it("excludes partial systems and the dropped endpoint from the full cohort", () => {
    const data = roundOneSchema.parse(exportData);
    const rows = fullCoverageResults(data);
    expect(data.leaderboard).toHaveLength(22);
    expect(rows).toHaveLength(20);
    expect(rows.some((row) => ["soniox-stt-async", "wispr-flow"].includes(row.id))).toBe(false);
    expect(data.leaderboard.map((row) => row.id)).not.toContain("groq-whisper-large-v3-turbo");
    const invalid = structuredClone(exportData);
    invalid.figures.overview.full_coverage_systems += 1;
    expect(roundOneSchema.safeParse(invalid).success).toBe(false);
  });

  it("rejects inconsistent rates, confidence bounds, and coverage", () => {
    const invalidBounds = structuredClone(exportData);
    invalidBounds.leaderboard[0]!.el_strict = "74.0 (76.5–71.7)";
    expect(roundOneSchema.safeParse(invalidBounds).success).toBe(false);
    const invalidCount = structuredClone(exportData);
    invalidCount.figures.partial_coverage["soniox-stt-async"].openai_clips = 1250;
    expect(roundOneSchema.safeParse(invalidCount).success).toBe(false);
    const invalidDifference = structuredClone(exportData);
    invalidDifference.figures.hints.overall.difference = 0.3;
    expect(roundOneSchema.safeParse(invalidDifference).success).toBe(false);
  });

  it("preserves missing scores and the separate Wispr Flow human subset", () => {
    const data = roundOneSchema.parse(exportData);
    expect(data.leaderboard.find(({ id }) => id === "soniox-stt-async")?.mini).toBeNull();
    expect(data.leaderboard.find(({ id }) => id === "wispr-flow")?.human).toBeNull();
    expect(data.figures.partial_coverage["wispr-flow"]).toMatchObject({
      human_rate: 0.72,
      human_clips: 101,
    });
  });
});
