import type { ReactNode } from "react";
import {
  fullCoverageResults,
  percent,
  percentagePoints,
  type RoundOneData,
} from "@/lib/round-one-data";

type FigureProps = {
  id: string;
  title: string;
  caption: ReactNode;
  children: ReactNode;
  featured?: boolean;
};

function MeasuredFigure({ id, title, caption, children, featured = false }: FigureProps) {
  return (
    <figure
      className={`results-measured-figure${featured ? " figure-featured" : ""}`}
      data-figure-id={id}
      aria-labelledby={`${id}-title`}
    >
      <header>
        <span className="results-figure-id">{id}</span>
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
};

function RateBars({ rows, models = false }: { rows: RateRow[]; models?: boolean }) {
  const left = models ? 255 : 135;
  const plotWidth = models ? 330 : 450;
  const plotHeight = rows.length * 32;
  const x = (rate: number) => left + rate * plotWidth;
  return (
    <>
      <div
        className="results-chart-scroll"
        tabIndex={0}
        role="region"
        aria-label="Bar chart; scroll horizontally on small screens"
      >
        <svg
          className="results-rate-chart"
          viewBox={`0 0 800 ${plotHeight + 75}`}
          role="img"
          aria-label="Pass rates with supplied 95% confidence intervals; exact values in the data table"
        >
          {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
            <g key={tick} className="results-chart-axis">
              <text x={x(tick)} y={16} textAnchor="middle">
                {percent(tick, 0)}
              </text>
              <line x1={x(tick)} x2={x(tick)} y1={27} y2={plotHeight + 28} />
            </g>
          ))}
          <text x={648} y={16} className="results-chart-label">
            Pass · 95% CI
          </text>
          <text x={796} y={16} textAnchor="end" className="results-chart-label">
            n
          </text>
          {rows.map((row, index) => {
            const y = index * 32 + 43;
            return (
              <g key={row.label}>
                <title>{`${row.label}: ${percent(row.value)}${row.ci ? `, 95% CI ${percent(row.ci[0])}–${percent(row.ci[1])}` : ""}; n=${row.n}${row.partial ? "; partial coverage" : ""}`}</title>
                <text
                  x={0}
                  y={y + 4}
                  className={models ? "results-model-label" : "results-chart-label"}
                >
                  {row.label}
                  {row.partial ? " †" : ""}
                </text>
                <rect
                  x={left}
                  y={y - 7}
                  width={row.value * plotWidth}
                  height={14}
                  className={row.partial ? "results-bar-partial" : "results-bar"}
                />
                {row.ci && (
                  <g className="results-ci">
                    <line x1={x(row.ci[0])} x2={x(row.ci[1])} y1={y} y2={y} />
                    <line x1={x(row.ci[0])} x2={x(row.ci[0])} y1={y - 5} y2={y + 5} />
                    <line x1={x(row.ci[1])} x2={x(row.ci[1])} y1={y - 5} y2={y + 5} />
                  </g>
                )}
                <text x={648} y={y + 4} className="results-chart-value">
                  {percent(row.value)}
                  {row.ci && ` [${(row.ci[0] * 100).toFixed(1)}, ${(row.ci[1] * 100).toFixed(1)}]`}
                </text>
                <text x={796} y={y + 4} textAnchor="end" className="results-chart-label">
                  {row.n.toLocaleString("en-US")}
                </text>
              </g>
            );
          })}
          <text
            x={left + plotWidth / 2}
            y={plotHeight + 65}
            textAnchor="middle"
            className="results-chart-label"
          >
            Adjudicated pass rate
          </text>
        </svg>
      </div>
      <details className="results-data-details">
        <summary>View exact values</summary>
        <div
          className="results-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Exact pass rates"
        >
          <table className="results-data-table">
            <thead>
              <tr>
                <th scope="col">{models ? "Model" : "Group"}</th>
                <th scope="col">Pass rate</th>
                <th scope="col">95% CI</th>
                <th scope="col">n</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">
                    {row.label}
                    {row.partial ? " †" : ""}
                  </th>
                  <td>{percent(row.value)}</td>
                  <td>{row.ci ? `${percent(row.ci[0])}–${percent(row.ci[1])}` : "Not supplied"}</td>
                  <td>{row.n.toLocaleString("en-US")}</td>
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
      title="The miss is isolated"
      featured
      caption={
        <>
          When a model misses the switched word, it usually gets every other word right. Spanish and
          Indonesian only; {result.latin_failures.toLocaleString("en-US")} failed model × clip
          evaluations across {result.n_models} full-coverage models. A recording can contribute a
          failure for each model. Case and punctuation are normalized.
        </>
      }
    >
      <div className="results-isolated-miss">
        <p className="results-big-stat">{percent(result.share)}</p>
        <p>
          of these failed transcripts missed <strong>only the switched word</strong>.<br />
          <span className="results-muted">
            {result.latin_failures_only_key_wrong.toLocaleString("en-US")} of{" "}
            {result.latin_failures.toLocaleString("en-US")} failed transcripts
          </span>
        </p>
      </div>
      <dl className="results-isolated-patterns">
        {Object.entries(result.by_category).map(([id, [only, failed, share]]) => (
          <div key={id}>
            <dt>Pattern {id}</dt>
            <dd>
              <span className="results-mini-track" aria-hidden="true">
                <span style={{ width: percent(share) }} />
              </span>
              <strong>{percent(share)}</strong>
              <span>
                {only} / {failed}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </MeasuredFigure>
  );
}

export function LeaderboardFigure({ data }: { data: RoundOneData }) {
  const rows = [...data.leaderboard]
    .sort((a, b) => b.adjudicated - a.adjudicated)
    .map((row) => ({
      label: row.model,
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
          Share of clips where the model kept every switched phrase in an accepted spelling.
          ElevenLabs TTS, no language hint. Whiskers show 95% bootstrap CIs. The top four intervals
          overlap; treat them as a tie at the top, not a strict ranking.{" "}
          <strong>† Partial coverage:</strong> Soniox has 1,104 / 1,250 clips (42 unadjudicated
          failures counted as fails); Wispr Flow has 200 / 1,250. Their different coverage limits
          comparisons.
        </>
      }
    >
      <RateBars rows={rows} models />
    </MeasuredFigure>
  );
}

export function GroupFigures({ data }: { data: RoundOneData }) {
  const n = data.overview.pooled_full.n / 5;
  const patterns = Object.entries(data.by_category.avg_adjudicated).map(([label, value]) => ({
    label: `Pattern ${label}`,
    value,
    ci: data.by_category.pooled_ci95[label as keyof typeof data.by_category.pooled_ci95],
    n,
  }));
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
        title="A random foreign word is hardest"
        caption="Equal-model average adjudicated pass rate across 21 full-coverage models, 250 scripts per pattern per model. Whiskers show supplied pooled 95% bootstrap CIs. Pattern 1a: English + one random foreign word."
      >
        <RateBars rows={patterns} />
      </MeasuredFigure>
      <MeasuredFigure
        id="FIG-06"
        title="Pass rate by language"
        caption="Equal-model average adjudicated pass rates across 21 full-coverage models, including the Mandarin-focused models. 250 scripts per language per model; supplied pooled 95% bootstrap CIs. These are comparisons on synthetic voices, not everyday speech."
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
        className="results-chart-scroll"
        tabIndex={0}
        role="region"
        aria-label={`${before} compared with ${after}; scroll horizontally on small screens`}
      >
        <svg
          className="results-paired-chart"
          viewBox={`0 0 850 ${rows.length * 32 + 50}`}
          role="img"
          aria-label={`${before} and ${after} pass rates; exact paired values in the table`}
        >
          {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
            <text
              key={tick}
              x={255 + tick * 290}
              y={15}
              textAnchor="middle"
              className="results-chart-label"
            >
              {percent(tick, 0)}
            </text>
          ))}
          <text x={570} y={15} className="results-chart-label">
            {rows[0]?.ci ? "Change · 95% CI (pp)" : "Pass rates"}
          </text>
          <text x={845} y={15} textAnchor="end" className="results-chart-label">
            n
          </text>
          {rows.map((row, index) => {
            const y = index * 32 + 40;
            return (
              <g key={row.model}>
                <title>{`${row.model}: ${before} ${percent(row.before)}, ${after} ${percent(row.after)}; n=${row.n}${row.diff !== undefined ? `; change ${percentagePoints(row.diff)}` : ""}${row.ci ? `; 95% CI ${percentagePoints(row.ci[0])} to ${percentagePoints(row.ci[1])}` : ""}`}</title>
                <text x={0} y={y + 4} className="results-model-label">
                  {row.model}
                </text>
                <line
                  x1={255 + row.before * 290}
                  x2={255 + row.after * 290}
                  y1={y}
                  y2={y}
                  className="results-pair-line"
                />
                <circle cx={255 + row.before * 290} cy={y} r={4} className="results-point-before" />
                <circle cx={255 + row.after * 290} cy={y} r={4} className="results-point-after" />
                <text x={570} y={y + 4} className="results-chart-value">
                  {row.diff !== undefined && row.ci
                    ? `${percentagePoints(row.diff)} [${(row.ci[0] * 100).toFixed(1)}, ${(row.ci[1] * 100).toFixed(1)}]`
                    : `${percent(row.before)} → ${percent(row.after)}`}
                </text>
                <text x={845} y={y + 4} textAnchor="end" className="results-chart-label">
                  {row.n.toLocaleString("en-US")}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <details className="results-data-details">
        <summary>View exact paired values</summary>
        <div
          className="results-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Paired pass rates"
        >
          <table className="results-data-table">
            <thead>
              <tr>
                <th scope="col">Model</th>
                <th scope="col">n</th>
                <th scope="col">{before}</th>
                <th scope="col">{after}</th>
                <th scope="col">Change</th>
                <th scope="col">95% CI for change</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.model}>
                  <th scope="row">{row.model}</th>
                  <td>{row.n}</td>
                  <td>{percent(row.before)}</td>
                  <td>{percent(row.after)}</td>
                  <td>{percentagePoints(row.diff ?? row.after - row.before)}</td>
                  <td>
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
      title="Accepted spellings change the score"
      caption="Strict code match vs. lenient code match, by model. Lenient also accepts listed romanized and katakana/hangul forms. The adjudicator only rescues formatting differences; translations still fail. Soniox and Wispr Flow have partial coverage as noted above. Intervals for these code-only comparisons were not supplied."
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
      title="Does a language hint help?"
      caption="Paired on clip ID within each model. The interval is for the change, not either endpoint. Gemini 3.5 is excluded because its API ignored the language options. Soniox uses 1,050 matched clips here, not its leaderboard denominator."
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
      title="Same scripts, different synthetic voice"
      caption="Changing only the TTS voice lowered pass rates by 18.6–25.4 percentage points for the eight tested models. Paired on clip ID, no hint; intervals are for the change. Gemini and Voxtral use smaller matched subsets. ElevenLabs Scribe is evaluated on ElevenLabs TTS in the main condition; it also drops on OpenAI TTS. Stage 2 adds human recordings to check how these results transfer."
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
  const rows = fullCoverageResults(data);
  const occupied: { x: number; y: number }[] = [];
  const points = rows.map((row, index) => {
    const x = 55 + (row.mean_mer / 0.6) * 590;
    const y = 340 - row.adjudicated * 300;
    const candidates = [0, -16, 16, -32, 32, -48, 48, -64, 64, -80, 80].map((dy) => ({
      x: x + 10,
      y: Math.min(325, Math.max(25, y + dy)),
    }));
    const label = candidates.find((candidate) =>
      occupied.every(
        (other) => Math.abs(candidate.x - other.x) > 24 || Math.abs(candidate.y - other.y) > 14,
      ),
    ) ?? { x: x + 30, y };
    occupied.push(label);
    return { row, index, x, y, label };
  });
  return (
    <MeasuredFigure
      id="FIG-04"
      title="Overall error and switched-word recovery move together"
      caption="Mean full-clip MER vs. adjudicated pass rate for the 21 full-coverage models (1,250 clips each). Models with lower overall error also tend to keep the switched word, but even the best miss it on about one clip in seven. Numbered dots match the model key; partial models are excluded."
    >
      <div
        className="results-chart-scroll"
        tabIndex={0}
        role="region"
        aria-label="MER versus adjudicated pass rate"
      >
        <svg
          className="results-scatter-chart"
          viewBox="0 0 700 405"
          role="img"
          aria-label="Scatter plot showing lower MER tends to accompany higher adjudicated pass rate"
        >
          {[0, 0.2, 0.4, 0.6, 0.8, 1].map((v) => (
            <g key={v} className="results-chart-axis">
              <text x={42} y={344 - v * 300} textAnchor="end">
                {percent(v, 0)}
              </text>
              <line x1={55} x2={645} y1={340 - v * 300} y2={340 - v * 300} />
            </g>
          ))}
          {[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6].map((v) => (
            <text
              key={v}
              x={55 + (v / 0.6) * 590}
              y={362}
              textAnchor="middle"
              className="results-chart-label"
            >
              {percent(v, 0)}
            </text>
          ))}
          <text x={55} y={16} className="results-chart-label">
            Adjudicated pass rate
          </text>
          <text x={350} y={394} textAnchor="middle" className="results-chart-label">
            Mean full-clip MER (lower is better)
          </text>
          {points.map(({ row, index, x, y, label }) => (
            <g key={row.model}>
              <title>{`${index + 1}. ${row.model}: MER ${percent(row.mean_mer)}; pass ${percent(row.adjudicated)}`}</title>
              <line
                x1={x}
                y1={y}
                x2={label.x}
                y2={label.y - 4}
                className="results-scatter-connector"
              />
              <circle cx={x} cy={y} r={4} className="results-point-after" />
              <text x={label.x} y={label.y} className="results-scatter-number">
                {index + 1}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <details className="results-data-details">
        <summary>Model key and exact values</summary>
        <div
          className="results-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Scatter model key"
        >
          <table className="results-data-table">
            <thead>
              <tr>
                <th scope="col">Dot</th>
                <th scope="col">Model</th>
                <th scope="col">Mean MER</th>
                <th scope="col">Pass</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.model}>
                  <td>{index + 1}</td>
                  <th scope="row">{row.model}</th>
                  <td>{percent(row.mean_mer)}</td>
                  <td>{percent(row.adjudicated)}</td>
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
      Number(b.pass_adjudicated) - Number(a.pass_adjudicated) || a.model.localeCompare(b.model),
  );
  return (
    <MeasuredFigure id="FIG-09" title="Every model on mes" caption={null}>
      <div
        className="results-table-scroll"
        tabIndex={0}
        role="region"
        aria-label="All mes case transcripts"
      >
        <table className="results-data-table results-case-table">
          <caption>
            Raw transcripts for es-1a-048, ElevenLabs TTS, no hint. Case and punctuation are
            preserved. Soniox's transcript says “mess”; its adjudication is pending and it is
            counted as a failure.
          </caption>
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col">Raw transcript</th>
              <th scope="col">Strict</th>
              <th scope="col">Adjudicated</th>
              <th scope="col">Output</th>
            </tr>
          </thead>
          <tbody>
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
                <tr key={row.model}>
                  <th scope="row">
                    <code>{row.model}</code>
                  </th>
                  <td>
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
                  <td>{row.pass_strict ? "Pass" : "Fail"}</td>
                  <td>
                    {row.fail_label === "unadjudicated"
                      ? "Pending (counted as fail)"
                      : row.pass_adjudicated
                        ? "Pass"
                        : "Fail"}
                  </td>
                  <td>{status}</td>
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
      title="How Round 1 outputs fail"
      caption={`Failure labels for ${total.toLocaleString("en-US")} failures across the 21 full-coverage models, main condition. Sound-alike outputs dominate; these labels describe transcripts, not why models behave this way. This is not the final human-audio breakdown.`}
    >
      <div
        className="results-table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Failure-mode transcript counts"
      >
        <table className="results-data-table results-failures-table">
          <thead>
            <tr>
              <th scope="col">Failure mode</th>
              <th scope="col">Transcripts</th>
              <th scope="col">Share</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(labels).map(([key, label]) => {
              const n = modes[key as keyof typeof labels];
              return (
                <tr key={key}>
                  <th scope="row">{label}</th>
                  <td>{n.toLocaleString("en-US")}</td>
                  <td>{percent(n / total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </MeasuredFigure>
  );
}
