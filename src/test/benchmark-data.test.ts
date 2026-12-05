import { describe, expect, it } from "vitest";
import {
  aggregate,
  benchmarkSchema,
  defaultFilters,
  eligibleSamples,
  filteredEvaluations,
  leaderboard,
  loadBenchmarkData,
  percentage,
  type BenchmarkData,
  type Evaluation,
} from "@/lib/benchmark-data";
import demo from "@/data/demo.json";

describe("Benchmark export rules", () => {
  it("aggregates corpus WER by reference-word denominators, not utterance mean", () => {
    const rows: Evaluation[] = [
      { modelId: "a", sampleId: "1", status: "ok", counts: { wordErrors: 1, referenceWords: 2 } },
      { modelId: "a", sampleId: "2", status: "ok", counts: { wordErrors: 1, referenceWords: 8 } },
    ];
    expect(aggregate(rows, "wer").value).toBe(0.2);
    expect(aggregate(rows, "wer").basis).toBe("corpus");
  });
  it("labels averages as macro when only sample rates exist", () => {
    expect(
      aggregate([{ modelId: "a", sampleId: "1", status: "ok", metrics: { wer: 0.3 } }], "wer"),
    ).toMatchObject({ basis: "macro", value: 0.3 });
  });
  it("preserves missing measurements instead of treating them as zero", () => {
    expect(aggregate([{ modelId: "a", sampleId: "1", status: "ok" }], "wer").value).toBeNull();
  });
  it("permits WER and CER above 100 percent without clamping", () => {
    expect(percentage(1.2)).toBe("120.0%");
    expect(
      benchmarkSchema.safeParse({
        ...demo,
        evaluations: [
          {
            modelId: "demo-1",
            sampleId: "example-01",
            status: "ok",
            metrics: { wer: 1.2, cer: 1.5 },
          },
        ],
      }).success,
    ).toBe(true);
  });
  it("reports failures without counting them as correct or zero-error predictions", () => {
    expect(
      aggregate(
        [
          { modelId: "a", sampleId: "1", status: "failed" },
          { modelId: "a", sampleId: "2", status: "skipped" },
        ],
        "wer",
      ),
    ).toMatchObject({ value: null, failed: 1, skipped: 1, measured: 0 });
  });
  it("rejects duplicate model/sample evaluations", () => {
    const first = demo.evaluations[0];
    if (!first) throw new Error("Fixture missing first row");
    expect(loadBenchmarkData({ ...demo, evaluations: [first, first] }).data).toBeNull();
  });
  it("rejects foreign keys not present in the export", () => {
    expect(
      loadBenchmarkData({
        ...demo,
        evaluations: [{ modelId: "unknown", sampleId: "example-01", status: "ok" }],
      }).data,
    ).toBeNull();
  });
  it("rejects nonfinite metrics and invalid exports without silently using demo", () => {
    expect(
      loadBenchmarkData({
        ...demo,
        evaluations: [
          { modelId: "demo-1", sampleId: "example-01", status: "ok", metrics: { wer: Infinity } },
        ],
      }).data,
    ).toBeNull();
    expect(loadBenchmarkData({}).data).toBeNull();
  });
  it("applies sample filters consistently to chart counts and evaluations", () => {
    const data: BenchmarkData = benchmarkSchema.parse(demo);
    const filters = { ...defaultFilters, pair: "en-vi", models: "demo-1" };
    expect(eligibleSamples(data, filters)).toHaveLength(3);
    expect(filteredEvaluations(data, filters)).toHaveLength(3);
    expect(leaderboard(data, filters, "wer")[0]?.measured).toBe(3);
    expect(leaderboard(data, { ...filters, models: "none" }, "wer")).toHaveLength(0);
  });
});
