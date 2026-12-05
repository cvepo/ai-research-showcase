import { inputIdeas } from "@/content/input-ideas";
import {
  eligibleSamples,
  filteredEvaluations,
  selectedModels,
  type BenchmarkData,
  type Filters,
} from "@/lib/benchmark-data";

export function accuracyComparisons(data: BenchmarkData, filters: Filters, sort: string) {
  const samples = eligibleSamples(data, filters);
  const evaluations = filteredEvaluations(data, filters);
  const ideaIds = [...new Set(samples.map((sample) => sample.inputIdea ?? "unassigned"))];
  const ideas = ideaIds.map(
    (id) =>
      inputIdeas.find((idea) => idea.id === id) ?? {
        id,
        label: id === "unassigned" ? "Unassigned input idea" : id,
        color: "var(--muted-foreground)",
      },
  );
  ideas.sort((a, b) => a.id.localeCompare(b.id));
  const rows = selectedModels(data, filters).map((model) => {
    const modelRows = evaluations.filter((row) => row.modelId === model.id);
    const scored = modelRows.filter(
      (row) => row.status === "ok" && row.metrics?.accuracy !== undefined,
    );
    const mean = (values: typeof scored) =>
      values.length
        ? values.reduce((sum, row) => sum + row.metrics!.accuracy!, 0) / values.length
        : null;
    const values = Object.fromEntries(
      ideas.map((idea) => {
        const ids = new Set(
          samples
            .filter((sample) => (sample.inputIdea ?? "unassigned") === idea.id)
            .map((sample) => sample.id),
        );
        return [idea.id, mean(scored.filter((row) => ids.has(row.sampleId)))];
      }),
    );
    return {
      ...model,
      values,
      overall: mean(scored),
      measured: scored.length,
      eligible: samples.length,
      failed: modelRows.filter((row) => row.status === "failed").length,
      skipped: modelRows.filter((row) => row.status === "skipped").length,
      missing: samples.length - modelRows.length,
    };
  });
  const effectiveSort =
    sort.startsWith("idea:") && !ideas.some((idea) => `idea:${idea.id}` === sort)
      ? "accuracy"
      : sort;
  rows.sort((a, b) => {
    if (effectiveSort === "name") return a.name.localeCompare(b.name);
    if (effectiveSort === "access")
      return a.access.localeCompare(b.access) || a.name.localeCompare(b.name);
    const value = (row: typeof a) =>
      effectiveSort.startsWith("idea:") ? row.values[effectiveSort.slice(5)] : row.overall;
    return (value(b) ?? -Infinity) - (value(a) ?? -Infinity) || a.name.localeCompare(b.name);
  });
  return { ideas, rows, effectiveSort };
}
