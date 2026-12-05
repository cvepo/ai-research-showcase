import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  LabelList,
} from "recharts";
import { ArrowDown } from "lucide-react";
import { useRef } from "react";
import { ViewportTooltip } from "@/components/benchmark/viewport-tooltip";
import {
  eligibleSamples,
  leaderboard,
  modelColor,
  percentage,
  pairLabel,
  switchLabels,
  type BenchmarkData,
  type Filters,
  type Metric,
} from "@/lib/benchmark-data";

export function ChartPanel({
  data,
  filters,
  chart,
}: {
  data: BenchmarkData;
  filters: Filters;
  chart: string;
}) {
  const chartViewport = useRef<HTMLDivElement>(null);
  const metric: Metric = chart === "cer" ? "cer" : "wer";
  const rows = leaderboard(data, filters, metric);
  const measuredRows = rows.filter((row) => row.value !== null);
  const grouped = chart === "languages" || chart === "switch-types";
  const groupKeys =
    chart === "languages"
      ? [...new Set(eligibleSamples(data, filters).map((sample) => sample.languagePair))]
      : [...new Set(eligibleSamples(data, filters).map((sample) => sample.switchType))];
  const label = (key: string) =>
    chart === "languages" ? pairLabel(key) : (switchLabels[key] ?? key);
  const groupRows = rows.map((model) => {
    const values: Record<string, number | string | null> = { name: model.name };
    groupKeys.forEach((key) => {
      const groupFilters = {
        ...filters,
        models: model.id,
        ...(chart === "languages" ? { pair: key } : { type: key }),
      };
      values[key] = leaderboard(data, groupFilters, "wer")[0]?.value ?? null;
    });
    return values;
  });
  const coverage = rows.map((row) => row.measured);
  const coverageLabel = coverage.length
    ? `${Math.min(...coverage)}–${Math.max(...coverage)} scored examples / model`
    : "No scored examples";
  const hasGroups = groupRows.some((row) => groupKeys.some((key) => typeof row[key] === "number"));
  const empty = measuredRows.length === 0 || (grouped && !hasGroups);
  const title =
    chart === "languages"
      ? "Word error rate by language pair"
      : chart === "switch-types"
        ? "Word error rate by switch pattern"
        : metric === "cer"
          ? "Character error rate"
          : "Word error rate";
  return (
    <section className="chart-panel" aria-label="Benchmark chart">
      <div className="chart-heading">
        <div>
          <h2>{title}</h2>
          <p>
            {coverageLabel} · {eligibleSamples(data, filters).length} eligible fixture examples
            <br />
            {data.metadata.isDemo
              ? "Synthetic values for design only. Fictional models, not measured rankings."
              : "Read metric definitions and coverage notes below."}
          </p>
        </div>
        <span className="chart-direction">
          <ArrowDown size={12} />
          Lower is better
        </span>
      </div>
      {empty ? (
        <div className="empty-chart">
          <div>
            <h3>No results for this selection</h3>
            <p>Select a model or reset your filters to see available examples.</p>
          </div>
        </div>
      ) : (
        <>
          {grouped && (
            <div className="group-legend">
              {groupKeys.map((key, i) => (
                <span key={key}>
                  <i className="model-color" data-color={i % 5} />
                  {label(key)}
                </span>
              ))}
            </div>
          )}
          <div
            className="error-chart-scroll"
            ref={chartViewport}
            tabIndex={0}
            role="region"
            aria-label="Error-rate chart; scroll vertically to compare every model"
          >
            <div
              className="chart-canvas"
              style={{
                height: Math.max(
                  340,
                  rows.length * (grouped ? Math.max(54, groupKeys.length * 24) : 42),
                ),
              }}
              role="img"
              aria-label={`${title}. ${measuredRows.map((row) => `${row.name}: ${percentage(row.value)}`).join("; ")}. ${data.metadata.isDemo ? "Illustrative values only." : "Evaluation export."}`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={grouped ? groupRows : measuredRows}
                  layout="vertical"
                  margin={{ top: 22, right: 56, left: 0, bottom: 8 }}
                  barCategoryGap={grouped ? "30%" : "42%"}
                >
                  <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="2 5" />
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "var(--muted-foreground)",
                      fontSize: 10,
                      fontFamily: "var(--font-mono)",
                    }}
                    tickFormatter={(value: number) => `${Math.round(value * 100)}%`}
                    domain={[0, "auto"]}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    axisLine={false}
                    tickLine={false}
                    width={118}
                    interval={0}
                    tick={{ fill: "var(--foreground)", fontSize: 11 }}
                  />
                  <Tooltip
                    cursor={{ fill: "var(--card)" }}
                    content={({ active, payload, label: tooltipLabel, coordinate }) => {
                      if (!active || !payload?.length) return null;
                      const row = measuredRows.find((item) => item.name === tooltipLabel);
                      return (
                        <ViewportTooltip
                          key={`${tooltipLabel}:${coordinate?.x}:${coordinate?.y}`}
                          viewport={chartViewport}
                          coordinate={coordinate}
                        >
                          <strong>{String(tooltipLabel)}</strong>
                          <p>
                            {row?.provider ?? "Provider unspecified"} ·{" "}
                            {row?.version ?? "Version unspecified"}
                          </p>
                          {payload.map((item, i) => (
                            <p key={i}>
                              {grouped ? label(String(item.dataKey)) : metric.toUpperCase()}:{" "}
                              {percentage(typeof item.value === "number" ? item.value : null)}
                            </p>
                          ))}
                          {row && (
                            <>
                              <p>
                                {row.measured} scored / {row.eligible} eligible · {row.basis}{" "}
                                aggregation
                              </p>
                              <p>
                                {row.failed} failed · {row.skipped} skipped · {row.missing} missing
                              </p>
                            </>
                          )}
                          {data.metadata.isDemo && <p>Illustrative demo — not measured results</p>}
                        </ViewportTooltip>
                      );
                    }}
                  />
                  {grouped ? (
                    groupKeys.map((key, i) => (
                      <Bar
                        key={key}
                        dataKey={key}
                        fill={modelColor(i)}
                        maxBarSize={20}
                        radius={[0, 2, 2, 0]}
                        isAnimationActive={false}
                      />
                    ))
                  ) : (
                    <Bar
                      dataKey="value"
                      maxBarSize={38}
                      radius={[0, 3, 3, 0]}
                      isAnimationActive={false}
                    >
                      {measuredRows.map((row) => (
                        <Cell key={row.id} fill={row.color} />
                      ))}
                      <LabelList
                        dataKey="value"
                        position="right"
                        formatter={(value: unknown) =>
                          typeof value === "number" ? percentage(value) : ""
                        }
                        fill="var(--foreground)"
                        fontSize={11}
                      />
                    </Bar>
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
      <div className="chart-caption">
        <span>
          {metric.toUpperCase()} ·{" "}
          {rows.some((row) => row.basis === "macro")
            ? "Macro average of available per-sample rates"
            : "Corpus errors / reference units"}
        </span>
        <span>
          {rows.reduce((sum, row) => sum + row.failed, 0)} failed ·{" "}
          {rows.reduce((sum, row) => sum + row.skipped, 0)} skipped ·{" "}
          {rows.reduce((sum, row) => sum + row.missing, 0)} missing rows
        </span>
      </div>
      <p className="annotation mt-3">
        {data.metadata.metricDefinitions?.[metric] ?? "Metric definition not provided."}
      </p>
      <details className="mt-3 text-xs text-muted-foreground">
        <summary className="cursor-pointer">Coverage & values</summary>
        <div
          className="mt-3 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Coverage and values table; scroll horizontally for more columns"
        >
          <table className="research-table">
            <thead>
              <tr>
                <th>Model</th>
                <th>{metric.toUpperCase()}</th>
                <th>Scored / eligible</th>
                <th>Failed / skipped / missing</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.name}</td>
                  <td>{percentage(row.value)}</td>
                  <td>
                    {row.measured} / {row.eligible}
                  </td>
                  <td>
                    {row.failed} / {row.skipped} / {row.missing}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
