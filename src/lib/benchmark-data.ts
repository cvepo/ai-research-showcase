import { z } from "zod";
import demoExport from "@/data/demo.json";

const nonnegative = z.number().finite().nonnegative();
const count = nonnegative.int();
export const benchmarkSchema = z
  .object({
    metadata: z.object({
      datasetVersion: z.string(),
      runId: z.string().optional(),
      isDemo: z.boolean(),
      metricDefinitions: z.record(z.string(), z.string()).optional(),
      repositoryUrl: z.url().optional(),
      datasetUrl: z.url().optional(),
    }),
    models: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        provider: z.string(),
        version: z.string().optional(),
        access: z.enum(["open_weight", "proprietary", "unknown"]),
      }),
    ),
    samples: z.array(
      z.object({
        id: z.string(),
        languagePair: z.string(),
        inputIdea: z.string().optional(),
        switchType: z.enum([
          "english_to_foreign_word",
          "foreign_to_english_word",
          "phrase",
          "monolingual_control",
          "other",
        ]),
        audioSource: z.enum(["human", "synthetic", "unknown"]),
        reference: z.string(),
        audioUrl: z.string().optional(),
      }),
    ),
    evaluations: z.array(
      z.object({
        modelId: z.string(),
        sampleId: z.string(),
        status: z.enum(["ok", "failed", "skipped"]),
        prediction: z.string().optional(),
        errorCode: z.string().optional(),
        metrics: z
          .object({
            accuracy: z.number().finite().min(0).max(1).optional(),
            wer: nonnegative.optional(),
            cer: nonnegative.optional(),
            switchAccuracy: z.number().finite().min(0).max(1).optional(),
          })
          .optional(),
        counts: z
          .object({
            wordErrors: count.optional(),
            referenceWords: count.optional(),
            characterErrors: count.optional(),
            referenceCharacters: count.optional(),
            correctSwitchUnits: count.optional(),
            totalSwitchUnits: count.optional(),
          })
          .optional(),
      }),
    ),
  })
  .superRefine((data, context) => {
    const models = new Set(data.models.map((model) => model.id));
    const samples = new Set(data.samples.map((sample) => sample.id));
    if (models.size !== data.models.length || samples.size !== data.samples.length)
      context.addIssue({ code: "custom", message: "Model and sample IDs must be unique." });
    const rows = new Set<string>();
    data.evaluations.forEach((row, i) => {
      const key = JSON.stringify([row.modelId, row.sampleId]);
      if (rows.has(key) || !models.has(row.modelId) || !samples.has(row.sampleId))
        context.addIssue({
          code: "custom",
          message: "Duplicate evaluation or unknown model/sample ID.",
          path: ["evaluations", i],
        });
      rows.add(key);
      if (
        row.counts?.correctSwitchUnits !== undefined &&
        row.counts.totalSwitchUnits !== undefined &&
        row.counts.correctSwitchUnits > row.counts.totalSwitchUnits
      )
        context.addIssue({
          code: "custom",
          message: "Correct switch units cannot exceed total switch units.",
          path: ["evaluations", i],
        });
    });
  });
export type BenchmarkData = z.infer<typeof benchmarkSchema>;
export type Model = BenchmarkData["models"][number];
export type Sample = BenchmarkData["samples"][number];
export type Evaluation = BenchmarkData["evaluations"][number];
export type Metric = "wer" | "cer";
export type Filters = {
  pair: string;
  type: string;
  source: string;
  access: string;
  models: string;
  idea?: string;
};
export const defaultFilters: Filters = {
  pair: "all",
  type: "all",
  source: "all",
  access: "all",
  models: "all",
  idea: "all",
};
export const switchLabels: Record<string, string> = {
  english_to_foreign_word: "English → non-English word",
  foreign_to_english_word: "Non-English → English word",
  phrase: "Phrase / clause",
  monolingual_control: "Monolingual control",
  other: "Other",
};
export const sourceLabels: Record<string, string> = {
  human: "Human",
  synthetic: "Synthetic",
  unknown: "Unspecified",
};
export const pairLabel = (pair: string) => pair.toUpperCase().replace("-", " ↔ ");
export const modelColor = (index: number) => `var(--chart-${(index % 5) + 1})`;
export const percentage = (ratio: number | null) =>
  ratio === null ? "Unavailable" : `${(ratio * 100).toFixed(1)}%`;

// Replace the demo import with the approved frontend-facing export. Invalid data never falls back to demo.
export function loadBenchmarkData(input: unknown): {
  data: BenchmarkData | null;
  error: string | null;
} {
  const result = benchmarkSchema.safeParse(input);
  return result.success
    ? { data: result.data, error: null }
    : {
        data: null,
        error:
          "The evaluation export is invalid. Results are unavailable until the export is corrected.",
      };
}
export const benchmark = loadBenchmarkData(demoExport);

export function eligibleSamples(data: BenchmarkData, filters: Filters) {
  return data.samples.filter(
    (sample) =>
      (filters.pair === "all" || sample.languagePair === filters.pair) &&
      (filters.type === "all" || sample.switchType === filters.type) &&
      (!filters.idea ||
        filters.idea === "all" ||
        (sample.inputIdea ?? "unassigned") === filters.idea) &&
      (filters.source === "all" || sample.audioSource === filters.source),
  );
}
export function selectedModels(data: BenchmarkData, filters: Filters) {
  const ids = filters.models.split(",");
  return data.models.filter(
    (model) =>
      (filters.models === "all" || ids.includes(model.id)) &&
      (filters.access === "all" || model.access === filters.access),
  );
}
export function filteredEvaluations(data: BenchmarkData, filters: Filters) {
  const samples = new Set(eligibleSamples(data, filters).map((sample) => sample.id));
  const models = new Set(selectedModels(data, filters).map((model) => model.id));
  return data.evaluations.filter((row) => samples.has(row.sampleId) && models.has(row.modelId));
}
export function aggregate(rows: Evaluation[], metric: Metric) {
  const successful = rows.filter((row) => row.status === "ok");
  const errorsKey = metric === "wer" ? "wordErrors" : "characterErrors";
  const referenceKey = metric === "wer" ? "referenceWords" : "referenceCharacters";
  const countRows = successful.filter(
    (row) => row.counts?.[errorsKey] !== undefined && (row.counts?.[referenceKey] ?? 0) > 0,
  );
  // Count-based aggregation uses only fully specified denominators; never mix corpus and macro rates.
  const allMeasured = successful.filter(
    (row) => row.metrics?.[metric] !== undefined || (row.counts?.[referenceKey] ?? 0) > 0,
  );
  const useCorpus = countRows.length > 0 && countRows.length === allMeasured.length;
  const macroRows = successful.filter((row) => row.metrics?.[metric] !== undefined);
  const denominator = countRows.reduce((sum, row) => sum + (row.counts?.[referenceKey] ?? 0), 0);
  const value = useCorpus
    ? countRows.reduce((sum, row) => sum + (row.counts?.[errorsKey] ?? 0), 0) / denominator
    : macroRows.length > 0
      ? macroRows.reduce((sum, row) => sum + (row.metrics?.[metric] ?? 0), 0) / macroRows.length
      : null;
  return {
    value,
    basis: useCorpus ? "corpus" : "macro",
    measured: useCorpus ? countRows.length : macroRows.length,
    failed: rows.filter((row) => row.status === "failed").length,
    skipped: rows.filter((row) => row.status === "skipped").length,
    denominator,
  };
}
export function leaderboard(data: BenchmarkData, filters: Filters, metric: Metric) {
  const rows = filteredEvaluations(data, filters);
  const samples = eligibleSamples(data, filters).length;
  return selectedModels(data, filters)
    .map((model) => {
      const modelRows = rows.filter((row) => row.modelId === model.id);
      return {
        ...model,
        ...aggregate(modelRows, metric),
        color: modelColor(data.models.findIndex((item) => item.id === model.id)),
        eligible: samples,
        missing: samples - modelRows.length,
      };
    })
    .sort((a, b) => (a.value ?? Infinity) - (b.value ?? Infinity));
}
