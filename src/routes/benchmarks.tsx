import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/benchmark/demo-notice";
import { ChartPanel } from "@/components/benchmark/chart-panel";
import { AccuracyChart } from "@/components/benchmark/accuracy-chart";
import { ModelSidebar } from "@/components/benchmark/model-sidebar";
import { SampleExplorer } from "@/components/benchmark/sample-explorer";
import {
  benchmark,
  eligibleSamples,
  filteredEvaluations,
  selectedModels,
  type Filters,
} from "@/lib/benchmark-data";
import { site } from "@/content/research";
import { inputIdeas } from "@/content/input-ideas";
import "@/components/benchmark/benchmarks.css";

type Search = {
  chart?: string;
  pair?: string;
  type?: string;
  source?: string;
  access?: string;
  models?: string;
  sample?: string;
  idea?: string;
  sort?: string;
};
const charts = [
  { id: "accuracy", label: "Accuracy" },
  { id: "wer", label: "Word error rate" },
  { id: "cer", label: "Character error rate" },
  { id: "languages", label: "Language pairs" },
  { id: "switch-types", label: "Switch patterns" },
  { id: "samples", label: "Sample explorer" },
];
export const Route = createFileRoute("/benchmarks")({
  validateSearch: (input: Record<string, unknown>): Search => {
    const result: Search = {};
    for (const key of [
      "chart",
      "pair",
      "type",
      "source",
      "access",
      "models",
      "sample",
      "idea",
      "sort",
    ] as const) {
      const value = input[key];
      if (typeof value === "string") result[key] = value;
    }
    if (result.chart && !charts.some((chart) => chart.id === result.chart))
      result.chart = "accuracy";
    if (
      result.sort &&
      !["accuracy", "name", "access", ...inputIdeas.map((idea) => `idea:${idea.id}`)].includes(
        result.sort,
      )
    )
      result.sort = "accuracy";
    return result;
  },
  head: () => ({
    meta: [
      { title: `${site.name} — Speech benchmark explorer` },
      {
        name: "description",
        content:
          "Explore illustrative code-switching ASR comparisons by model, language pair and switch pattern. Real evaluations are in progress.",
      },
      { property: "og:title", content: `${site.name} — Speech benchmark explorer` },
      {
        property: "og:description",
        content:
          "A research-first explorer for multilingual speech recognition. Current values are illustrative, not measured results.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Benchmarks,
});
function Benchmarks() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const data = benchmark.data;
  if (!data)
    return (
      <main className="dataset-page">
        <h1 className="section-heading">Results unavailable</h1>
        <p className="editorial-text">{benchmark.error}</p>
      </main>
    );
  const filters: Filters = {
    pair: search.pair ?? "all",
    type: search.type ?? "all",
    source: search.source ?? "all",
    access: search.access ?? "all",
    models: search.models ?? "all",
    idea: search.idea ?? "all",
  };
  const chart = search.chart ?? "accuracy";
  const update = (patch: Partial<Search>) => {
    void navigate({
      search: (previous) => ({ ...previous, ...patch }),
      replace: true,
      resetScroll: false,
    });
  };
  const download = () => {
    const exportData = {
      metadata: data.metadata,
      models: selectedModels(data, filters),
      samples: eligibleSamples(data, filters),
      evaluations: filteredEvaluations(data, filters),
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${data.metadata.isDemo ? "illustrative-demo" : "benchmark"}-filtered.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };
  return (
    <main className="benchmarks-report">
      <header className="benchmarks-intro">
        <Link to="/" className="report-return">
          Back to the report
        </Link>
        <h1>Results explorer</h1>
        <p className="benchmarks-deck">
          Compare recognition errors across models, language pairs and switch patterns, then inspect
          the corresponding transcripts. These figures accompany the research report.
        </p>
        {data.metadata.isDemo && <DemoNotice />}
      </header>
      <details className="comparison-settings">
        <summary>
          <span>Comparison settings</span>
          <span className="comparison-count">
            {selectedModels(data, filters).length} models · {eligibleSamples(data, filters).length}{" "}
            eligible examples
          </span>
          <ChevronDown size={15} aria-hidden="true" />
        </summary>
        <ModelSidebar data={data} filters={filters} onChange={(patch) => update(patch)} />
      </details>
      <nav className="metric-tabs" aria-label="Benchmark visualizations">
        {charts
          .filter(
            (item) =>
              item.id !== "cer" ||
              data.evaluations.some(
                (row) =>
                  row.metrics?.cer !== undefined || row.counts?.characterErrors !== undefined,
              ),
          )
          .map((item) => (
            <Button
              variant="ghost"
              key={item.id}
              aria-pressed={chart === item.id}
              className="metric-tab"
              onClick={() => update({ chart: item.id })}
            >
              {item.label}
            </Button>
          ))}
      </nav>
      <div className="benchmark-figure" aria-live="polite">
        {chart === "samples" ? (
          <SampleExplorer
            data={data}
            filters={filters}
            sampleId={search.sample ?? ""}
            onSampleChange={(sample) => update({ sample })}
          />
        ) : chart === "accuracy" ? (
          <AccuracyChart
            data={data}
            filters={filters}
            sort={search.sort ?? "accuracy"}
            onSortChange={(sort) => update({ sort })}
          />
        ) : (
          <ChartPanel data={data} filters={filters} chart={chart} />
        )}
      </div>
      <section className="reading-notes" aria-labelledby="reading-notes-title">
        <h2 id="reading-notes-title">Reading these comparisons</h2>
        <div>
          <p>
            <strong>Metrics.</strong> The accuracy scoring definition is shown with its figure. WER
            counts word errors; CER counts character errors. Lower values indicate fewer errors
            under the scorer’s definitions. Language-pair and switch-pattern views compare WER
            within each group.
          </p>
          <p>
            <strong>Coverage.</strong> Filters apply to figures, transcripts and downloads. Models
            may have different scored coverage; failed, skipped and missing evaluations are shown
            separately, never scored as zero. Open “Coverage &amp; values” for exact counts.
          </p>
        </div>
      </section>
      <footer className="dashboard-footer">
        <span>
          {data.metadata.datasetVersion} · {data.metadata.runId ?? "Run unspecified"} ·{" "}
          {data.metadata.isDemo ? "Illustrative, not measured" : "Evaluation export"}
        </span>
        <span>
          {eligibleSamples(data, filters).length} eligible examples ·{" "}
          {selectedModels(data, filters).length} selected models
        </span>
        <Button variant="ghost" onClick={download}>
          <Download />
          Download filtered JSON
        </Button>
      </footer>
    </main>
  );
}
