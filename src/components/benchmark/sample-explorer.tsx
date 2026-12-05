import { ChevronLeft, ChevronRight, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  eligibleSamples,
  filteredEvaluations,
  selectedModels,
  pairLabel,
  switchLabels,
  sourceLabels,
  percentage,
  type BenchmarkData,
  type Filters,
} from "@/lib/benchmark-data";

export function SampleExplorer({
  data,
  filters,
  sampleId,
  onSampleChange,
}: {
  data: BenchmarkData;
  filters: Filters;
  sampleId: string;
  onSampleChange: (id: string) => void;
}) {
  const samples = eligibleSamples(data, filters);
  const sample = samples.find((item) => item.id === sampleId) ?? samples[0];
  if (!sample)
    return (
      <section className="chart-panel empty-chart">
        <div>
          <h3>No examples match these filters</h3>
          <p>Reset your filters to browse the illustrative examples.</p>
        </div>
      </section>
    );
  const index = samples.indexOf(sample);
  const rows = filteredEvaluations(data, filters).filter((row) => row.sampleId === sample.id);
  return (
    <section className="chart-panel sample-panel">
      <div className="chart-heading">
        <div>
          <h2>At the language boundary</h2>
          <p>Illustrative reference and prediction inspection. No real model attribution.</p>
        </div>
        <span className="annotation">
          {index + 1} / {samples.length}
        </span>
      </div>
      <div className="sample-toolbar">
        <Button
          variant="outline"
          size="icon"
          aria-label="Previous sample"
          disabled={index === 0}
          onClick={() => {
            const previous = samples[index - 1];
            if (previous) onSampleChange(previous.id);
          }}
        >
          <ChevronLeft />
        </Button>
        <div>
          <Select value={sample.id} onValueChange={onSampleChange}>
            <SelectTrigger aria-label="Select sample">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {samples.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.id} · {pairLabel(item.languagePair)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          variant="outline"
          size="icon"
          aria-label="Next sample"
          disabled={index === samples.length - 1}
          onClick={() => {
            const next = samples[index + 1];
            if (next) onSampleChange(next.id);
          }}
        >
          <ChevronRight />
        </Button>
      </div>
      <div className="sample-meta">
        <span>{pairLabel(sample.languagePair)}</span>
        <span>{switchLabels[sample.switchType]}</span>
        <span>{sourceLabels[sample.audioSource]} · fixture label</span>
      </div>
      <div className="sample-reference">
        <div className="example-label">Reference transcript · Illustrative</div>
        <p dir="auto">{sample.reference}</p>
        {sample.audioUrl ? (
          <audio className="mt-5 w-full" controls preload="none" src={sample.audioUrl}>
            Audio playback is not supported.
          </audio>
        ) : (
          <div className="sample-audio">
            <VolumeX size={14} />
            Audio unavailable — no approved recording supplied.
          </div>
        )}
      </div>
      <div className="example-label mt-7">Fictional model predictions</div>
      {selectedModels(data, filters).map((model) => {
        const row = rows.find((item) => item.modelId === model.id);
        return (
          <div className="sample-prediction" key={model.id}>
            <span className="model-name">{model.name}</span>
            <p dir="auto" className={row?.status === "failed" ? "text-destructive" : ""}>
              {row?.status === "failed"
                ? "API failure — illustrative example, not a transcription error"
                : row?.status === "skipped"
                  ? "Evaluation skipped"
                  : (row?.prediction ?? "Prediction unavailable")}
            </p>
            <span className="model-rate">
              {row?.status === "ok" ? percentage(row.metrics?.wer ?? null) : "—"}
              <br />
              <span className="text-[9px]">WER fixture</span>
            </span>
          </div>
        );
      })}
      {selectedModels(data, filters).length === 0 && (
        <p className="annotation py-8">Select a model to inspect its example prediction.</p>
      )}
      <p className="annotation mt-6">
        Fixture metrics are synthetic layout values, not calculated from these transcripts.
        Scorer-provided alignments are not available; no inferred error categories are shown.
      </p>
    </section>
  );
}
