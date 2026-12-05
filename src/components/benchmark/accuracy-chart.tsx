import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useRef } from "react";
import { createPortal } from "react-dom";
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
            Each cluster is one speech-to-text model; each color is an input idea. Higher is better.
          </p>
        </div>
        <div className="accuracy-sort">
          <FilterSelect
            label="Sort models by"
            value={effectiveSort}
            onChange={onSortChange}
            options={[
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
            {rows.length} models · Scroll horizontally to compare every cluster. Exact values are
            available below.
          </p>
          <div className="accuracy-plot">
            <div className="accuracy-axis" aria-hidden="true">
              <span className="accuracy-axis-title">Accuracy</span>
              <div>
                {[100, 75, 50, 25, 0].map((tick) => (
                  <span key={tick}>{tick}%</span>
                ))}
              </div>
            </div>
            <div
              className="accuracy-scroller"
              ref={chartViewport}
              tabIndex={0}
              role="region"
              aria-label="Clustered accuracy chart; use left and right arrows to scroll models"
            >
              <div
                className="accuracy-canvas"
                style={{ minWidth: Math.max(560, rows.length * 154) }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={rows}
                    margin={{ top: 20, right: 20, bottom: 20, left: 4 }}
                    barCategoryGap="20%"
                    barGap={2}
                  >
                    <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="2 5" />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                      height={80}
                      angle={-30}
                      textAnchor="end"
                      tick={{ fill: "var(--foreground)", fontSize: 11 }}
                    />
                    <YAxis hide domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} />
                    <Tooltip
                      cursor={{ fill: "var(--muted)" }}
                      content={({ active, payload, label, coordinate }) => {
                        if (!active || !payload?.length || typeof document === "undefined")
                          return null;
                        const row = rows.find((item) => item.name === label);
                        const viewport = chartViewport.current;
                        const rect = viewport?.getBoundingClientRect();
                        const x =
                          (rect?.left ?? 0) + (coordinate?.x ?? 0) - (viewport?.scrollLeft ?? 0);
                        const y = (rect?.top ?? 0) + (coordinate?.y ?? 0);
                        const width = Math.min(340, window.innerWidth - 24);
                        const left = Math.max(12, Math.min(x + 16, window.innerWidth - width - 12));
                        const top = Math.max(12, Math.min(y + 16, window.innerHeight - 380));
                        return createPortal(
                          <div
                            className="chart-tooltip"
                            role="tooltip"
                            style={{
                              position: "fixed",
                              left,
                              top,
                              width,
                              zIndex: 80,
                              pointerEvents: "none",
                              maxHeight: "calc(100dvh - 24px)",
                              overflowY: "auto",
                            }}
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
                          </div>,
                          document.body,
                        );
                      }}
                    />
                    {ideas.map((idea) => (
                      <Bar
                        key={idea.id}
                        dataKey={(row) => row.values[idea.id]}
                        name={`${idea.id} · ${idea.label}`}
                        fill={idea.color}
                        maxBarSize={24}
                        radius={[2, 2, 0, 0]}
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
