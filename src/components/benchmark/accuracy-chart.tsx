import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useRef } from "react";
import { ViewportTooltip } from "@/components/benchmark/viewport-tooltip";
import { inputIdeaLabel } from "@/content/input-ideas";
import { accuracyComparisons } from "@/lib/accuracy-comparisons";
import { percentage, type BenchmarkData, type Filters } from "@/lib/benchmark-data";
import { FilterSelect } from "@/components/benchmark/model-sidebar";

export function AccuracyChart({
  data,
  filters,
  sort,
  onSortChange,
}: {
  data: BenchmarkData;
  filters: Filters;
  sort: string;
  onSortChange: (sort: string) => void;
}) {
  const { ideas, rows, effectiveSort } = accuracyComparisons(data, filters, sort);
  const chartViewport = useRef<HTMLDivElement>(null);
  const hasValues = rows.some((row) => Object.values(row.values).some((value) => value !== null));
  const definition =
    data.metadata.metricDefinitions?.["accuracy"] ??
    "Accuracy scoring definition: to be confirmed. No approved accuracy measurements supplied.";
  return (
    <section className="chart-panel accuracy-panel" aria-labelledby="accuracy-heading">
      <div className="chart-heading">
        <div>
          <h2 id="accuracy-heading">Accuracy by input idea</h2>
          <p>
            Each row is one speech-to-text model; each color is an input idea. Higher is better.
          </p>
        </div>
        <div className="accuracy-sort">
          <FilterSelect
            label="Sort models by"
            value={sort}
            onChange={onSortChange}
            options={[
              ...(effectiveSort !== sort
                ? [{ value: sort, label: "Overall accuracy (temporary fallback)" }]
                : []),
              { value: "accuracy", label: "Overall accuracy" },
              { value: "name", label: "Model name" },
              { value: "access", label: "Open / closed source" },
              ...ideas.map((idea) => ({
                value: `idea:${idea.id}`,
                label: `Accuracy · input idea ${idea.id}`,
              })),
            ]}
          />
        </div>
      </div>
      <p className="accuracy-definition">{definition}</p>
      {effectiveSort !== sort && (
        <p className="annotation">
          That input idea has no examples in this cohort. Showing overall accuracy order instead.
        </p>
      )}
      <ul className="input-idea-key" aria-label="Input idea color key">
        {ideas.map((idea) => (
          <li key={idea.id}>
            <i style={{ background: idea.color }} aria-hidden="true" />
            <span>
              <strong>{idea.id}</strong> {idea.label}
            </span>
          </li>
        ))}
      </ul>
      {!hasValues ? (
        <div className="empty-chart">
          <div>
            <h3>No accuracy values for this selection</h3>
            <p>
              Select models and input ideas with available values, or reset the comparison settings.
            </p>
          </div>
        </div>
      ) : (
        <>
          <p className="accuracy-scroll-hint">
            {rows.length} models · Scroll down to compare every model. Exact values are available
            below.
          </p>
          <div className="accuracy-plot">
            <div className="accuracy-scale" aria-hidden="true">
              <span>Accuracy</span>
              <div>
                {[0, 25, 50, 75, 100].map((tick) => (
                  <span key={tick} style={{ left: `${tick}%` }}>
                    {tick}%
                  </span>
                ))}
              </div>
            </div>
            <div
              className="accuracy-scroller"
              ref={chartViewport}
              tabIndex={0}
              role="region"
              aria-label="Grouped accuracy chart; use up and down arrows to scroll models"
            >
              <div
                className="accuracy-canvas"
                style={{
                  height: Math.max(320, rows.length * Math.max(64, ideas.length * 16 + 28)),
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={rows}
                    layout="vertical"
                    margin={{ top: 12, right: 22, bottom: 12, left: 4 }}
                    barCategoryGap="24%"
                    barGap={2}
                  >
                    <CartesianGrid
                      horizontal={false}
                      stroke="var(--border)"
                      strokeDasharray="2 5"
                    />
                    <XAxis
                      type="number"
                      hide
                      domain={[0, 1]}
                      ticks={[0, 0.25, 0.5, 0.75, 1]}
                      interval={0}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                      width={118}
                      tick={{ fill: "var(--foreground)", fontSize: 11 }}
                    />
                    <Tooltip
                      cursor={{ fill: "var(--muted)" }}
                      content={({ active, payload, label, coordinate }) => {
                        if (!active || !payload?.length || typeof document === "undefined")
                          return null;
                        const row = rows.find((item) => item.name === label);
                        return (
                          <ViewportTooltip
                            key={`${label}:${coordinate?.x}:${coordinate?.y}`}
                            viewport={chartViewport}
                            coordinate={coordinate}
                          >
                            <strong>{String(label)}</strong>
                            {payload.map((item) => (
                              <p key={String(item.name)}>
                                {String(item.name)}:{" "}
                                {percentage(typeof item.value === "number" ? item.value : null)}
                              </p>
                            ))}
                            {row && (
                              <p>
                                {row.measured} scored / {row.eligible} eligible examples across
                                selected ideas
                              </p>
                            )}
                            {data.metadata.isDemo && (
                              <p>Synthetic fixture · not measured results</p>
                            )}
                          </ViewportTooltip>
                        );
                      }}
                    />
                    {ideas.map((idea) => (
                      <Bar
                        key={idea.id}
                        dataKey={(row) => row.values[idea.id]}
                        name={`${idea.id} · ${idea.label}`}
                        fill={idea.color}
                        maxBarSize={12}
                        radius={[0, 2, 2, 0]}
                        isAnimationActive={false}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
      <div className="chart-caption">
        <span>Mean of available accuracy values · missing values are not zero</span>
        <span>
          {rows.reduce((sum, row) => sum + row.failed, 0)} failed ·{" "}
          {rows.reduce((sum, row) => sum + row.skipped, 0)} skipped ·{" "}
          {rows.reduce((sum, row) => sum + row.missing, 0)} missing rows
        </span>
      </div>
      <details className="accuracy-values">
        <summary>Coverage &amp; values</summary>
        <div
          className="accuracy-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Accuracy and coverage table; scroll horizontally for more columns"
        >
          <table className="research-table">
            <thead>
              <tr>
                <th>Model</th>
                <th>Access</th>
                {ideas.map((idea) => (
                  <th key={idea.id} title={inputIdeaLabel(idea.id)}>
                    {idea.id}
                  </th>
                ))}
                <th>Scored / eligible</th>
                <th>Failed / skipped / missing</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.name}</th>
                  <td>
                    {row.access === "open_weight"
                      ? "Open weight"
                      : row.access === "proprietary"
                        ? "Closed source"
                        : "Unknown"}
                  </td>
                  {ideas.map((idea) => (
                    <td key={idea.id}>{percentage(row.values[idea.id] ?? null)}</td>
                  ))}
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
