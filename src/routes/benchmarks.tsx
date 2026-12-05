import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Download, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/benchmark/demo-notice";
import { ChartPanel } from "@/components/benchmark/chart-panel";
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

type Search = {
  chart?: string;
  pair?: string;
  type?: string;
  source?: string;
  access?: string;
  models?: string;
  sample?: string;
};
const charts = [
  { id: "wer", label: "Word error rate" },
  { id: "cer", label: "Character error rate" },
  { id: "languages", label: "Language pairs" },
  { id: "switch-types", label: "Switch patterns" },
  { id: "samples", label: "Sample explorer" },
];
export const Route = createFileRoute("/benchmarks")({
  validateSearch: (input: Record<string, unknown>): Search => {
    const result: Search = {};
    for (const key of ["chart", "pair", "type", "source", "access", "models", "sample"] as const) {
      const value = input[key];
      if (typeof value === "string") result[key] = value;
    }
    if (result.chart && !charts.some((chart) => chart.id === result.chart)) result.chart = "wer";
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
  const [mobileOpen, setMobileOpen] = useState(false);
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
  };
  const chart = search.chart ?? "wer";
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
    <main className="dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Results explorer</h1>
          <p>Code-switching speech recognition · Companion figures and transcripts</p>
        </div>
        {data.metadata.isDemo && <DemoNotice />}
        <Button
          variant="outline"
          size="icon"
          className="mobile-filter-toggle"
          aria-label="Toggle model filters"
          aria-expanded={mobileOpen}
          aria-controls="benchmark-filters"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <SlidersHorizontal />
        </Button>
      </div>
      <div className="metric-tabs" role="tablist" aria-label="Benchmark visualizations">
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
              role="tab"
              aria-selected={chart === item.id}
              className="metric-tab"
              onClick={() => update({ chart: item.id })}
            >
              {item.label}
            </Button>
          ))}
      </div>
      <div className="explorer-body">
        {chart === "samples" ? (
          <SampleExplorer
            data={data}
            filters={filters}
            sampleId={search.sample ?? ""}
            onSampleChange={(sample) => update({ sample })}
          />
        ) : (
          <ChartPanel data={data} filters={filters} chart={chart} />
        )}
        <ModelSidebar
          data={data}
          filters={filters}
          mobileOpen={mobileOpen}
          onChange={(patch) => update(patch)}
        />
      </div>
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
