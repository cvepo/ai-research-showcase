import { describe, expect, it } from "vitest";
import { accuracyComparisons } from "@/lib/accuracy-comparisons";
import {
  benchmarkSchema,
  defaultFilters,
  eligibleSamples,
  filteredEvaluations,
} from "@/lib/benchmark-data";
import demo from "@/data/demo.json";

describe("Accuracy comparisons", () => {
  it("labels the overall accuracy fallback when a requested input idea is outside the cohort", () => {
    const data = benchmarkSchema.parse(demo);
    const result = accuracyComparisons(data, { ...defaultFilters, pair: "en-es" }, "idea:1b");
    expect(result.ideas.some((idea) => idea.id === "1b")).toBe(false);
    expect(result.effectiveSort).toBe("accuracy");
    const values = result.rows.map((row) => row.overall ?? -Infinity);
    expect(values).toEqual([...values].sort((a, b) => b - a));
  });
  it("does not derive unapproved accuracy from WER or turn missing and failed values into zero", () => {
    const data = benchmarkSchema.parse(demo);
    data.evaluations = [
      { modelId: "demo-1", sampleId: "example-01", status: "ok", metrics: { accuracy: 0.8 } },
      { modelId: "demo-1", sampleId: "example-02", status: "ok", metrics: { wer: 0 } },
      { modelId: "demo-1", sampleId: "example-03", status: "failed" },
    ];
    const { rows } = accuracyComparisons(
      data,
      { ...defaultFilters, models: "demo-1,demo-2" },
      "accuracy",
    );
    expect(rows[0]).toMatchObject({
      id: "demo-1",
      overall: 0.8,
      measured: 1,
      failed: 1,
      missing: 3,
    });
    expect(rows[0]?.values["2b"]).toBeNull();
    expect(rows[1]).toMatchObject({ id: "demo-2", overall: null, measured: 0 });
  });
  it("applies input-idea filters to chart values, sample coverage and download rows together", () => {
    const data = benchmarkSchema.parse(demo);
    const filters = { ...defaultFilters, models: "demo-1", idea: "3" };
    const { ideas, rows } = accuracyComparisons(data, filters, "idea:3");
    expect(ideas.map((idea) => idea.id)).toEqual(["3"]);
    expect(eligibleSamples(data, filters)).toHaveLength(2);
    expect(filteredEvaluations(data, filters)).toHaveLength(2);
    expect(rows[0]?.eligible).toBe(2);
    expect(rows[0]?.overall).toBe(rows[0]?.values["3"]);
  });
  it("provides thirty fictional models and orders by the selected input idea, keeping missing values last", () => {
    const data = benchmarkSchema.parse(demo);
    expect(data.models).toHaveLength(30);
    const { rows } = accuracyComparisons(data, defaultFilters, "idea:3");
    const values = rows.flatMap((row) => (row.values["3"] === null ? [] : [row.values["3"]!]));
    expect(values).toEqual([...values].sort((a, b) => b - a));
  });
});
