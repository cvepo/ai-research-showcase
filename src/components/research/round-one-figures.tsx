import type { ReactNode } from "react";
import {
  fullCoverageResults,
  percent,
  percentagePoints,
  type RoundOneData,
} from "@/lib/round-one-data";
import { modelName } from "@/lib/model-names";

type FigureProps = {
  id: string;
  title: string;
  caption: ReactNode;
  children: ReactNode;
  featured?: boolean;
};

export function MeasuredFigure({ id, title, caption, children, featured = false }: FigureProps) {
  return (
    <figure
      className={`results-measured-figure${featured ? " figure-featured" : ""}`}
      data-figure-id={id}
      aria-labelledby={`${id}-title`}
    >
      <header>
        <span className="results-figure-id">Figure {id.replace("FIG-", "")}.</span>
        <h3 id={`${id}-title`}>{title}</h3>
      </header>
      {children}
      {caption != null && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

type RateRow = {
  label: string;
  value: number;
  ci?: readonly [number, number];
  n: number;
  partial?: boolean;
  count?: number;
};

export function RateAxis() {
  return (
    <div className="results-rate-axis" aria-hidden="true">
      {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
        <span key={tick} style={{ left: percent(tick) }}>
          {percent(tick, 0)}
        </span>
      ))}
    </div>
  );
}

function RateMark({ value, ci, partial }: Pick<RateRow, "value" | "ci" | "partial">) {
  return (
    <svg
      className="results-row-plot"
      viewBox="0 0 100 16"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <rect x={0} y={4} width={100} height={8} className="results-bar-track" />
      <rect
        x={0}
        y={4}
        width={value * 100}
        height={8}
        className={partial ? "results-bar-partial" : "results-bar"}
      />
      {ci && (
        <g className="results-ci">
          <line x1={ci[0] * 100} x2={ci[1] * 100} y1={8} y2={8} />
          <line x1={ci[0] * 100} x2={ci[0] * 100} y1={2} y2={14} />
          <line x1={ci[1] * 100} x2={ci[1] * 100} y1={2} y2={14} />
        </g>
      )}
    </svg>
  );
}

function RateBars({
  rows,
  models = false,
  metric = "Adjudicated pass rate",
  countLabel = "n",
}: {
  rows: RateRow[];
  models?: boolean;
  metric?: string;
  countLabel?: string;
}) {
  const hasIntervals = rows.some((row) => row.ci);
  const hasCounts = rows.some((row) => row.count !== undefined);
  return (
    <>
      <div
        className={`results-row-chart${hasCounts ? " results-count-chart" : ""}`}
        role="group"
        aria-label={metric}
      >
        <div className="results-chart-columns" aria-hidden="true">
          <span>{models ? "Model" : "Group"}</span>
          <RateAxis />
          <span>{hasIntervals ? "Rate · 95% CI" : "Share"}</span>
          <span>{countLabel}</span>
        </div>
        {rows.map((row) => (
          <div className="results-chart-row" key={row.label}>
            <span className="results-row-label">
              {row.label}
              {row.partial ? " †" : ""}
            </span>
            <RateMark {...row} />
            <span className="results-row-value">
              {percent(row.value)}
              {row.ci && (
                <small>
                  <span className="sr-only">95% CI </span>[{percent(row.ci[0])},{" "}
                  {percent(row.ci[1])}]
                </small>
              )}
            </span>
            <span className="results-row-count">
              <span className="sr-only">{countLabel}: </span>
              {row.count !== undefined && `${row.count.toLocaleString("en-US")} / `}
              {row.n.toLocaleString("en-US")}
            </span>
          </div>
        ))}
        <p className="results-axis-title">{metric}</p>
      </div>
      <details className="results-data-details">
        <summary>View exact values</summary>
        <div
          className="results-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Exact pass rates"
        >
          <table role="table" className="results-data-table">
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col">
                  {models ? "Model" : "Group"}
                </th>
                <th role="columnheader" scope="col">
                  Rate
                </th>
                {hasIntervals && (
                  <th role="columnheader" scope="col">
                    95% CI
                  </th>
                )}
                <th role="columnheader" scope="col">
                  {countLabel}
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {rows.map((row) => (
                <tr role="row" key={row.label}>
                  <th role="rowheader" scope="row">
                    {row.label}
                    {row.partial ? " †" : ""}
                  </th>
                  <td role="cell" data-label="Rate">
                    {percent(row.value)}
                  </td>
                  {hasIntervals && (
                    <td role="cell" data-label="95% CI">
                      {row.ci ? `${percent(row.ci[0])}–${percent(row.ci[1])}` : "Not supplied"}
                    </td>
                  )}
                  <td role="cell" data-label={countLabel}>
                    {row.count !== undefined && `${row.count.toLocaleString("en-US")} / `}
                    {row.n.toLocaleString("en-US")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}

export function IsolatedMissFigure({ data }: { data: RoundOneData }) {
  const result = data.only_key_wrong;
  return (
    <MeasuredFigure
      id="FIG-04b"
      title="Isolated switched-word failures"
      caption={
        <>
          In {percent(result.share)} of failed Spanish and Indonesian transcripts (
          {result.latin_failures_only_key_wrong.toLocaleString("en-US")} of{" "}
          {result.latin_failures.toLocaleString("en-US")}), the error was confined to the switched
          word. The analysis covers {result.n_models} full-coverage models. Each recording can
          contribute a failure for each model. Case and punctuation are normalized.
        </>
      }
    >
      <RateBars
        metric="Share of failed transcripts with only the switched word wrong"
        countLabel="Only / failed"
        rows={[
          {
            label: "All patterns",
            value: result.share,
            count: result.latin_failures_only_key_wrong,
            n: result.latin_failures,
          },
          ...["1a", "1b", "2a", "2b", "3"].map((id) => {
            const [count, n, value] = result.by_category[id as keyof typeof result.by_category];
            return { label: `Pattern ${id}`, value, count, n };
          }),
        ]}
      />
    </MeasuredFigure>
  );
}

export function LeaderboardFigure({ data }: { data: RoundOneData }) {
  const rows = [...data.leaderboard]
    .sort((a, b) => b.adjudicated - a.adjudicated)
    .map((row) => ({
      label: modelName(row.model),
      value: row.adjudicated,
      ci: row.adjudicated_ci95,
      n: row.n,
      partial: row.n !== data.overview.scripts,
    }));
  return (
    <MeasuredFigure
      id="FIG-03"
      title="Model leaderboard"
      caption={
        <>
          Adjudicated pass rate: proportion of clips for which the transcript contains an accepted
          spelling of every switched phrase. The evaluation uses ElevenLabs TTS without a language
          hint. Whiskers show 95% bootstrap confidence intervals. The intervals for the top four
          models overlap, limiting interpretation of their rank order.{" "}
          <strong>† Partial coverage:</strong> Soniox stt-async-v6 covers 1,104 / 1,250 clips (42
          unadjudicated outputs counted as failures); Wispr Flow covers 200 / 1,250. The differences
          in coverage limit direct comparisons.
        </>
      }
    >
      <RateBars rows={rows} models />
    </MeasuredFigure>
  );
}

export function GroupFigures({ data }: { data: RoundOneData }) {
  const n = data.overview.pooled_full.n / 5;
  const patterns = Object.entries(data.by_category.avg_adjudicated)
    .map(([label, value]) => ({
      label: `Pattern ${label}`,
      value,
      ci: data.by_category.pooled_ci95[label as keyof typeof data.by_category.pooled_ci95],
      n,
    }))
    .sort((a, b) => b.value - a.value);
  const names = { es: "Spanish", id: "Indonesian", ja: "Japanese", ko: "Korean", zh: "Mandarin" };
  const languages = Object.entries(data.by_language.avg_adjudicated)
    .map(([id, value]) => ({
      label: names[id as keyof typeof names],
      value,
      ci: data.by_language.pooled_ci95[id as keyof typeof names],
      n,
    }))
    .sort((a, b) => b.value - a.value);
  return (
    <>
      <MeasuredFigure
        id="FIG-05"
        title="Pass rate by switching pattern"
        caption={`Mean adjudicated pass rate across ${data.full_coverage_models.length} full-coverage models, weighted equally, with 250 scripts per pattern per model. Whiskers show the supplied pooled 95% bootstrap confidence intervals. Pattern 1a consists of an English sentence with one randomly positioned word from another language.`}
      >
        <RateBars rows={patterns} />
      </MeasuredFigure>
      <MeasuredFigure
        id="FIG-06"
        title="Pass rate by language"
        caption={`Mean adjudicated pass rates across ${data.full_coverage_models.length} full-coverage models, weighted equally, including Mandarin-focused models. Each model was evaluated on 250 scripts per language. Whiskers show the supplied pooled 95% bootstrap confidence intervals. These comparisons apply to synthetic speech and do not estimate performance on everyday speech.`}
      >
        <RateBars rows={languages} />
      </MeasuredFigure>
    </>
  );
}

type PairedRow = {
  model: string;
  n: number;
  before: number;
  after: number;
  diff?: number;
  ci?: readonly [number, number];
};

function PairedRates({
  rows,
  before,
  after,
}: {
  rows: PairedRow[];
  before: string;
  after: string;
}) {
  return (
    <>
      <p className="results-chart-legend">
        <span>
          <i className="results-dot-before" />
          {before}
        </span>
        <span>
          <i className="results-dot-after" />
          {after}
        </span>
      </p>
      <div
        className="results-row-chart results-paired-rows"
        role="group"
        aria-label={`${before} compared with ${after}`}
      >
        <div className="results-chart-columns" aria-hidden="true">
          <span>Model</span>
          <RateAxis />
          <span>Pass rates{rows[0]?.ci && " · change (pp)"}</span>
          <span>n</span>
        </div>
        {rows.map((row) => (
          <div className="results-chart-row" key={row.model}>
            <span className="results-row-label">{modelName(row.model)}</span>
            <div className="results-pair-plot" aria-hidden="true">
              <span
                className="results-pair-line"
                style={{
                  left: percent(Math.min(row.before, row.after)),
                  width: percent(Math.abs(row.after - row.before)),
                }}
              />
              <i className="results-dot-before" style={{ left: percent(row.before) }} />
              <i className="results-dot-after" style={{ left: percent(row.after) }} />
            </div>
            <span className="results-row-value">
              <span>
                <span className="sr-only">{before}: </span>
                {percent(row.before)} <span aria-hidden="true">→</span>{" "}
                <span className="sr-only">{after}: </span>
                {percent(row.after)}
              </span>
              {!row.ci && (
                <span className="results-print-change">
                  {" "}
                  · Δ {percentagePoints(row.diff ?? row.after - row.before)}
                </span>
              )}
              {row.diff !== undefined && row.ci && (
                <small>
                  Δ {percentagePoints(row.diff)}
                  <br />
                  <span className="sr-only">95% CI </span>[{percentagePoints(row.ci[0])},{" "}
                  {percentagePoints(row.ci[1])}]
                </small>
              )}
            </span>
            <span className="results-row-count">
              <span className="sr-only">n: </span>
              {row.n.toLocaleString("en-US")}
            </span>
          </div>
        ))}
        <p className="results-axis-title">Pass rate</p>
      </div>
      <details className="results-data-details">
        <summary>View exact paired values</summary>
        <div
          className="results-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Paired pass rates"
        >
          <table role="table" className="results-data-table">
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col">
                  Model
                </th>
                <th role="columnheader" scope="col">
                  n
                </th>
                <th role="columnheader" scope="col">
                  {before}
                </th>
                <th role="columnheader" scope="col">
                  {after}
                </th>
                <th role="columnheader" scope="col">
                  Change
                </th>
                <th role="columnheader" scope="col">
                  95% CI for change
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {rows.map((row) => (
                <tr role="row" key={row.model}>
                  <th role="rowheader" scope="row">
                    {modelName(row.model)}
                  </th>
                  <td role="cell" data-label="n">
                    {row.n}
                  </td>
                  <td role="cell" data-label={before}>
                    {percent(row.before)}
                  </td>
                  <td role="cell" data-label={after}>
                    {percent(row.after)}
                  </td>
                  <td role="cell" data-label="Change">
                    {percentagePoints(row.diff ?? row.after - row.before)}
                  </td>
                  <td role="cell" data-label="95% CI for change">
                    {row.ci
                      ? `${percentagePoints(row.ci[0])} to ${percentagePoints(row.ci[1])}`
                      : "Not supplied"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}

export function GradingGapFigure({ data }: { data: RoundOneData }) {
  return (
    <MeasuredFigure
      id="FIG-07"
      title="Strict and lenient pass rates"
      caption="Strict and lenient deterministic pass rates by model. Lenient matching also accepts listed romanizations and katakana or hangul forms. Adjudication accepts formatting differences but not translations. Soniox stt-async-v6 and Wispr Flow have partial coverage. Confidence intervals were not supplied for these deterministic comparisons."
    >
      <PairedRates
        before="Strict"
        after="Lenient"
        rows={data.leaderboard.map((row) => ({
          model: row.model,
          n: row.n,
          before: row.strict,
          after: row.lenient,
        }))}
      />
    </MeasuredFigure>
  );
}

export function HintFigure({ data }: { data: RoundOneData }) {
  return (
    <MeasuredFigure
      id="FIG-08"
      title="Effect of language hints"
      caption="Evaluations are paired by clip ID within each model. Intervals describe the change in pass rate rather than either condition's pass rate. Gemini 3.5 Transcribe is excluded because its API did not apply the language options. The Soniox stt-async-v6 estimate uses 1,050 matched clips, a different denominator from the leaderboard."
    >
      <PairedRates
        before="No hint"
        after="Language hint"
        rows={data.hint_effect.map((row) => ({
          model: row.model,
          n: row.n,
          before: row.none,
          after: row.lang,
          diff: row.diff,
          ci: row.diff_ci95,
        }))}
      />
    </MeasuredFigure>
  );
}

export function VoiceFigure({ data }: { data: RoundOneData }) {
  return (
    <MeasuredFigure
      id="FIG-13"
      title="Effect of synthetic voice"
      caption="Changing only the TTS voice reduced pass rates by 18.6–25.4 percentage points for the eight tested models. Evaluations are paired by clip ID without a language hint, and intervals describe the change in pass rate. Gemini 3.5 Transcribe and Mistral Voxtral Mini Transcribe use smaller matched subsets. ElevenLabs Scribe v3 also scores lower on OpenAI TTS than on ElevenLabs TTS, the main condition. Finding F3 compares both voices with human recordings."
    >
      <PairedRates
        before="ElevenLabs TTS"
        after="OpenAI TTS"
        rows={data.tts_voice_effect.map((row) => ({
          model: row.model,
          n: row.n,
          before: row.elevenlabs,
          after: row.openai_tts,
          diff: row.diff,
          ci: row.diff_ci95,
        }))}
      />
    </MeasuredFigure>
  );
}

export function ErrorScatterFigure({ data }: { data: RoundOneData }) {
  const rows = [...fullCoverageResults(data)].sort((a, b) => b.adjudicated - a.adjudicated);
  return (
    <MeasuredFigure
      id="FIG-04"
      title="Full-clip error and switched-phrase recovery"
      caption={`Mean full-clip MER and adjudicated pass rate for the ${data.full_coverage_models.length} full-coverage models (1,250 clips each), ordered as in the leaderboard. Both columns use a 0–100% scale. Lower MER and higher pass rate are better; the metrics measure different things. Partial-coverage models are excluded.`}
    >
      <div
        className="results-error-comparison"
        role="group"
        aria-label="Full-clip MER and adjudicated pass rate by model"
      >
        <div className="results-error-columns" aria-hidden="true">
          <span>Model</span>
          <span>
            Mean MER ↓<RateAxis />
          </span>
          <span>
            Pass rate ↑<RateAxis />
          </span>
        </div>
        {rows.map((row) => (
          <div className="results-error-row" key={row.model}>
            <span className="results-row-label">{modelName(row.model)}</span>
            <span className="results-error-cell results-mer-cell">
              <span className="results-mobile-measure">MER ↓</span>
              <RateMark value={row.mean_mer} partial />
              <span>{percent(row.mean_mer)}</span>
            </span>
            <span className="results-error-cell">
              <span className="results-mobile-measure">Pass ↑</span>
              <RateMark value={row.adjudicated} />
              <span>{percent(row.adjudicated)}</span>
            </span>
          </div>
        ))}
      </div>
      <details className="results-data-details">
        <summary>View exact values</summary>
        <div
          className="results-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Full-clip error and switched-phrase recovery"
        >
          <table role="table" className="results-data-table">
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col">
                  Model
                </th>
                <th role="columnheader" scope="col">
                  Mean MER
                </th>
                <th role="columnheader" scope="col">
                  Pass
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {rows.map((row) => (
                <tr role="row" key={row.model}>
                  <th role="rowheader" scope="row">
                    {modelName(row.model)}
                  </th>
                  <td role="cell" data-label="Mean MER">
                    {percent(row.mean_mer)}
                  </td>
                  <td role="cell" data-label="Pass rate">
                    {percent(row.adjudicated)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </MeasuredFigure>
  );
}

export function CaseOutputsFigure({ data }: { data: RoundOneData }) {
  const rows = [...data.case_mes].sort(
    (a, b) =>
      Number(b.pass_adjudicated) - Number(a.pass_adjudicated) ||
      modelName(a.model).localeCompare(modelName(b.model)),
  );
  return (
    <MeasuredFigure id="FIG-09" title="Model outputs on the same clip" caption={null}>
      <div
        className="results-table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Transcripts by model for the worked example"
      >
        <table role="table" className="results-data-table results-case-table">
          <caption>
            All models received the same ElevenLabs TTS clip (es-1a-048) without a language hint.
            Transcripts preserve original capitalization and punctuation. Soniox stt-async-v6
            produced “mess”; the output is counted as a failure pending adjudication.
          </caption>
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col">
                Model
              </th>
              <th role="columnheader" scope="col">
                Raw transcript
              </th>
              <th role="columnheader" scope="col">
                Strict
              </th>
              <th role="columnheader" scope="col">
                Adjudicated
              </th>
              <th role="columnheader" scope="col">
                Output
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map((row) => {
              const status =
                row.fail_label === "unadjudicated"
                  ? "pending"
                  : row.pass_adjudicated
                    ? "correct"
                    : row.fail_label === "translated"
                      ? "translated"
                      : "meaning lost";
              return (
                <tr role="row" key={row.model}>
                  <th role="rowheader" scope="row">
                    {modelName(row.model)}
                  </th>
                  <td role="cell" data-label="Raw transcript">
                    {row.text.split(/\b(mess|month|mes)\b/i).map((part, index) =>
                      /^(mess|month|mes)$/i.test(part) ? (
                        <mark
                          key={index}
                          className={`results-target results-target-${status.replaceAll(" ", "-")}`}
                        >
                          {part}
                        </mark>
                      ) : (
                        part
                      ),
                    )}
                  </td>
                  <td role="cell" data-label="Strict">
                    {row.pass_strict ? "Pass" : "Fail"}
                  </td>
                  <td role="cell" data-label="Adjudicated">
                    {row.fail_label === "unadjudicated"
                      ? "Pending (counted as fail)"
                      : row.pass_adjudicated
                        ? "Pass"
                        : "Fail"}
                  </td>
                  <td role="cell" data-label="Output">
                    {status}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </MeasuredFigure>
  );
}

export function FailureModesFigure({ data }: { data: RoundOneData }) {
  const labels = {
    phonetic: "Sound-alike in the wrong language",
    translated: "Translated",
    dropped: "Omitted",
    wrong_word: "Different word in the right language",
    other: "Other",
    partial: "Part of a multi-word phrase",
    unadjudicated: "Adjudication pending",
  };
  const modes = data.failure_modes_total_full_models;
  const total = Object.values(modes).reduce((sum, n) => sum + n, 0);
  return (
    <MeasuredFigure
      id="FIG-11-R1"
      title="Round 1 failure modes"
      caption={`Distribution of failure labels for ${total.toLocaleString("en-US")} failures across the ${data.full_coverage_models.length} full-coverage models in the main condition. Phonetic substitutions are the most frequent failure mode. The labels describe transcript outcomes, not their causes. The analysis does not include human recordings.`}
    >
      <div
        className="results-table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Failure-mode transcript counts"
      >
        <table role="table" className="results-data-table results-failures-table">
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col">
                Failure mode
              </th>
              <th role="columnheader" scope="col">
                Transcripts
              </th>
              <th role="columnheader" scope="col">
                Share
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {Object.entries(labels).map(([key, label]) => {
              const n = modes[key as keyof typeof labels];
              return (
                <tr role="row" key={key}>
                  <th role="rowheader" scope="row">
                    {label}
                  </th>
                  <td role="cell" data-label="Transcripts">
                    {n.toLocaleString("en-US")}
                  </td>
                  <td role="cell" data-label="Share">
                    {percent(n / total)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </MeasuredFigure>
  );
}
